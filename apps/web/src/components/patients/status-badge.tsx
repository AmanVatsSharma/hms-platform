import { Badge } from '@/components/ui/badge';
import type { PatientStatus } from '@/lib/api';
import { cn } from '@/lib/utils';

export const STATUS_META: Record<PatientStatus, { label: string; dot: string; className: string }> = {
  waiting: { label: 'Waiting', dot: 'bg-warning', className: 'bg-warning/10 text-foreground border-warning/30' },
  'in-consultation': { label: 'In consultation', dot: 'bg-primary', className: 'bg-primary/10 text-primary border-primary/25' },
  admitted: { label: 'Admitted', dot: 'bg-info', className: 'bg-info/10 text-foreground border-info/25' },
  scheduled: { label: 'Scheduled', dot: 'bg-muted-foreground/60', className: 'text-muted-foreground' },
  discharged: { label: 'Discharged', dot: 'bg-success', className: 'bg-success/10 text-foreground border-success/25' },
};

export function StatusBadge({ status }: { status: PatientStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium', meta.className)}>
      <span aria-hidden className={cn('size-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </Badge>
  );
}
