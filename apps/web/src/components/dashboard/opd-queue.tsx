import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { QueueEntry } from '@/lib/api';
import { cn } from '@/lib/utils';

const PRIORITY: Record<QueueEntry['priority'], { label: string; className: string }> = {
  urgent: { label: 'Urgent', className: 'border-destructive/30 bg-destructive/10 text-destructive' },
  priority: { label: 'Priority', className: 'border-saffron/40 bg-accent text-accent-foreground' },
  routine: { label: 'Routine', className: 'text-muted-foreground' },
};

export function OpdQueue({ queue }: { queue: QueueEntry[] }) {
  return (
    <Card className="rise gap-0 py-0" style={{ '--i': 4 } as React.CSSProperties}>
      <CardHeader className="border-b px-6 py-5">
        <CardTitle className="font-display text-xl font-medium">Waiting now</CardTitle>
        <CardDescription>Longest waits first · {queue.length} patients in OPD queue</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ol className="divide-y">
          {queue.map((q) => (
            <li key={q.token} className="flex items-center gap-4 px-6 py-3.5">
              <span className="w-14 shrink-0 rounded-md bg-secondary px-2 py-1 text-center font-mono text-xs font-medium text-secondary-foreground">
                {q.token}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{q.patientName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  <span className="font-mono">{q.uhid}</span> · {q.doctor} · {q.department}
                </p>
              </div>
              <span
                className={cn(
                  'hidden items-center gap-1 text-xs tabular-nums sm:flex',
                  q.waitingMinutes >= 45 ? 'font-medium text-warning' : 'text-muted-foreground',
                )}
              >
                <Clock className="size-3.5" aria-hidden />
                {q.waitingMinutes} min
              </span>
              <Badge variant="outline" className={cn('w-[4.5rem] justify-center', PRIORITY[q.priority].className)}>
                {PRIORITY[q.priority].label}
              </Badge>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
