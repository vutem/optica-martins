/** Regras de disponibilidade da agenda. Ajuste aqui para refletir a operação real. */
export const scheduleConfig = {
  /** 0 = domingo ... 6 = sábado. Intervalos em "HH:MM". */
  openingHours: {
    0: [],
    1: [['09:00', '12:00'], ['13:30', '18:00']],
    2: [['09:00', '12:00'], ['13:30', '18:00']],
    3: [['09:00', '12:00'], ['13:30', '18:00']],
    4: [['09:00', '12:00'], ['13:30', '18:00']],
    5: [['09:00', '12:00'], ['13:30', '18:00']],
    6: [['09:00', '13:00']],
  } as Record<number, [string, string][]>,
  slotMinutes: 30,
  daysAhead: 45,
  /** Antecedência mínima em minutos para um horário do mesmo dia. */
  minLeadMinutes: 120,
  /** Datas fechadas (feriados etc.) no formato YYYY-MM-DD. */
  closedDates: ['2026-12-25', '2027-01-01'],
}

export type ServiceId = 'avaliacao' | 'consultoria' | 'lentes' | 'contato'

export const services: {
  id: ServiceId
  name: string
  duration: number
  description: string
}[] = [
  {
    id: 'avaliacao',
    name: 'Avaliação visual',
    duration: 30,
    description: 'Conferência da sua receita, medidas pupilares e ajustes para orientar a escolha dos óculos.',
  },
  {
    id: 'consultoria',
    name: 'Consultoria de armações',
    duration: 45,
    description: 'Análise de rosto, estilo e rotina para encontrar a armação certa.',
  },
  {
    id: 'lentes',
    name: 'Orientação sobre lentes',
    duration: 30,
    description: 'Tratamentos, espessuras e tecnologias explicados com calma.',
  },
  {
    id: 'contato',
    name: 'Atendimento de lentes de contato',
    duration: 30,
    description: 'Orientação de uso, cuidados e opções disponíveis na loja.',
  },
]
