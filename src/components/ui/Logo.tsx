import { cn } from '../../lib/format'

export function Logo({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const ink = tone === 'light' ? '#F5F4F0' : '#111214'
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <svg viewBox="0 0 44 44" className="h-9 w-9 shrink-0" aria-hidden>
        <circle cx="17" cy="22" r="13" fill="none" stroke={ink} strokeWidth="1.6" />
        <circle cx="27" cy="22" r="13" fill="none" stroke="#269CC5" strokeWidth="1.6" />
        <path d="M14 28V16l8 8 8-8v12" fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none" style={{ color: ink }}>
        <span className="text-[10px] font-medium tracking-[0.42em] opacity-70">ÓPTICA</span>
        <span className="mt-1 text-[19px] font-bold tracking-[0.16em]">MARTINS</span>
      </span>
    </span>
  )
}
