import { Info, OctagonAlert, TriangleAlert, type LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ClinicalAlert } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';

const LEVEL: Record<ClinicalAlert['level'], { icon: LucideIcon; rule: string; text: string }> = {
  critical: { icon: OctagonAlert, rule: 'bg-destructive', text: 'text-destructive' },
  warning: { icon: TriangleAlert, rule: 'bg-warning', text: 'text-warning' },
  info: { icon: Info, rule: 'bg-info', text: 'text-info' },
};

export function AlertsPanel({ alerts }: { alerts: ClinicalAlert[] }) {
  return (
    <Card className="rise gap-0 py-0" style={{ '--i': 5 } as React.CSSProperties}>
      <CardHeader className="border-b px-6 py-5">
        <CardTitle className="font-display text-xl font-medium">Needs attention</CardTitle>
        <CardDescription>Clinical and operational alerts</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="divide-y">
          {alerts.map((a) => {
            const { icon: Icon, rule, text } = LEVEL[a.level];
            return (
              <li key={a.id} className="relative flex gap-3 px-6 py-4">
                <span aria-hidden className={cn('absolute inset-y-3 left-0 w-[3px] rounded-r-full', rule)} />
                <Icon className={cn('mt-0.5 size-4 shrink-0', text)} aria-label={a.level} />
                <div className="min-w-0">
                  <p className="text-sm leading-snug font-medium">{a.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{a.detail}</p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground/80 tabular-nums">{formatDateTime(a.at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
