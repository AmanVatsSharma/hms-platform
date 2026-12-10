import type { Metadata } from 'next';
import { AlertsPanel } from '@/components/dashboard/alerts-panel';
import { OpdQueue } from '@/components/dashboard/opd-queue';
import { StatTile } from '@/components/dashboard/stat-tile';
import { PageHeader } from '@/components/shell/page-header';
import { getDashboardSummary } from '@/lib/api';
import { formatLongDate } from '@/lib/format';
import { MOCK_NOW } from '@/lib/mock/patients';

export const metadata: Metadata = { title: 'Overview' };

export default async function DashboardPage() {
  const { stats, queue, alerts } = await getDashboardSummary();

  return (
    <>
      <PageHeader eyebrow={formatLongDate(MOCK_NOW)} title="Good morning, Dr. Mehta" description="Here is where the facility stands right now." />

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <StatTile key={s.key} stat={s} index={i} />
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <OpdQueue queue={queue} />
        <AlertsPanel alerts={alerts} />
      </section>
    </>
  );
}
