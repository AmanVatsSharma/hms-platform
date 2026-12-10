import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { DashboardSummary } from '@/lib/api';
import { cn } from '@/lib/utils';

type Stat = DashboardSummary['stats'][number];

/**
 * Colour reflects whether the movement is *good news*, not its direction:
 * occupancy rising is a warning, collections rising is a win. We deliberately
 * use amber (not vermilion) for "bad" — vermilion is reserved for clinical alerts.
 */
function tone(stat: Stat): 'good' | 'bad' | 'flat' {
  if (stat.trend === 'flat') return 'flat';
  return (stat.trend === 'up') === stat.upIsGood ? 'good' : 'bad';
}

export function StatTile({ stat, index }: { stat: Stat; index: number }) {
  const t = tone(stat);
  const Icon = stat.trend === 'up' ? ArrowUpRight : stat.trend === 'down' ? ArrowDownRight : Minus;

  return (
    <Card className="rise gap-0 p-5" style={{ '--i': index } as React.CSSProperties}>
      <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
      <p className="mt-3 font-display text-[2.1rem] leading-none font-medium tracking-tight tabular-nums">{stat.value}</p>
      <p
        className={cn(
          'mt-3 flex items-center gap-1 text-xs font-medium',
          t === 'good' && 'text-success',
          t === 'bad' && 'text-warning',
          t === 'flat' && 'text-muted-foreground',
        )}
      >
        <Icon className="size-3.5" aria-hidden />
        {stat.delta}
      </p>
    </Card>
  );
}
