import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-8', className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M5.5 17h5l2.6-6.5 4.3 12 2.7-5.5h6.4"
        fill="none"
        stroke="var(--saffron)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Brand({ inverted = false, className }: { inverted?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <BrandMark />
      <div className="leading-none">
        <p className={cn('font-display text-[19px] font-semibold tracking-tight', inverted ? 'text-white' : 'text-foreground')}>
          HMS
        </p>
        <p
          className={cn(
            'mt-1 text-[10px] font-medium uppercase tracking-[0.16em]',
            inverted ? 'text-sidebar-muted' : 'text-muted-foreground',
          )}
        >
          Hospital Management
        </p>
      </div>
    </div>
  );
}
