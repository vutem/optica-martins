-- Óptica Martins: estrutura inicial do banco (Supabase / Postgres)
-- Rode no SQL Editor do Supabase. Cria catálogo, clientes, agendamentos e pedidos,
-- com proteção contra conflito de horários direto no banco.

create extension if not exists btree_gist;

-- Perfis de equipe (para o futuro painel administrativo)
create table if not exists staff (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null default 'atendente' check (role in ('admin', 'atendente')),
  created_at timestamptz not null default now()
);

create or replace function is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where user_id = auth.uid())
$$;

-- Catálogo -----------------------------------------------------------------
create table if not exists products (
  id text primary key,
  slug text unique not null,
  active boolean not null default true,
  position int not null default 0,
  data jsonb not null,                 -- mesmo formato de src/data/types.ts (Product)
  updated_at timestamptz not null default now()
);
alter table products enable row level security;
create policy "catálogo público" on products for select using (active);
create policy "equipe gerencia catálogo" on products for all using (is_staff()) with check (is_staff());

-- Clientes -----------------------------------------------------------------
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users on delete set null,
  name text not null,
  phone text,
  email text,
  created_at timestamptz not null default now()
);
alter table customers enable row level security;
create policy "cliente vê o próprio cadastro" on customers for select using (user_id = auth.uid() or is_staff());
create policy "equipe gerencia clientes" on customers for all using (is_staff()) with check (is_staff());

-- Agendamentos -------------------------------------------------------------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  service text not null,
  starts_at timestamp not null,         -- horário local da loja
  ends_at timestamp not null,
  status text not null default 'pendente' check (status in ('pendente', 'confirmado', 'cancelado', 'concluido')),
  customer_id uuid references customers on delete set null,
  name text not null,
  phone text not null,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  -- impede dois atendimentos sobrepostos (exceto cancelados)
  constraint bookings_no_overlap exclude using gist (tsrange(starts_at, ends_at) with &&) where (status <> 'cancelado')
);
alter table bookings enable row level security;
create policy "equipe gerencia agendamentos" on bookings for all using (is_staff()) with check (is_staff());

-- Horários ocupados de um dia, sem expor dados pessoais
create or replace function busy_slots(p_date date)
returns table (start_min int, end_min int) language sql stable security definer set search_path = public as $$
  select (extract(hour from starts_at) * 60 + extract(minute from starts_at))::int,
         (extract(hour from ends_at) * 60 + extract(minute from ends_at))::int
  from bookings
  where starts_at::date = p_date and status <> 'cancelado'
$$;

-- Cria a solicitação; a restrição de exclusão garante que não haja conflito
create or replace function create_booking(
  p_service text, p_date date, p_time time, p_duration int,
  p_name text, p_phone text, p_email text, p_notes text
) returns table (id uuid, code text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  v_start timestamp := p_date + p_time;
  v_code text := 'OM-' || upper(substr(md5(random()::text), 1, 6));
begin
  if v_start < now() at time zone 'America/Sao_Paulo' then
    raise exception 'horário no passado';
  end if;
  if p_duration not between 15 and 120 then
    raise exception 'duração inválida';
  end if;
  return query
    insert into bookings (code, service, starts_at, ends_at, name, phone, email, notes)
    values (v_code, p_service, v_start, v_start + make_interval(mins => p_duration), p_name, p_phone, nullif(p_email, ''), nullif(p_notes, ''))
    returning bookings.id, bookings.code, bookings.created_at;
end $$;

grant execute on function busy_slots(date) to anon, authenticated;
grant execute on function create_booking(text, date, time, int, text, text, text, text) to anon, authenticated;

-- Pedidos ------------------------------------------------------------------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers on delete set null,
  items jsonb not null,
  total numeric(10, 2) not null,
  channel text not null default 'chat' check (channel in ('chat', 'online', 'loja')),
  status text not null default 'novo' check (status in ('novo', 'em_atendimento', 'pago', 'em_producao', 'pronto', 'entregue', 'cancelado')),
  payment_ref text,                     -- id do provedor de pagamento (futuro)
  created_at timestamptz not null default now()
);
alter table orders enable row level security;
create policy "visitante registra pedido" on orders for insert with check (channel = 'chat' and status = 'novo');
create policy "equipe gerencia pedidos" on orders for all using (is_staff()) with check (is_staff());
