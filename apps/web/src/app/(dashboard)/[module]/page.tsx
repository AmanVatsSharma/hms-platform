import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/shell/page-header';
import { findNavItem } from '@/lib/nav';

type Props = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { module: slug } = await params;
  return { title: findNavItem(slug)?.label ?? 'Not found' };
}

/** Placeholder for every sidebar module whose screens aren't built yet. */
export default async function ModulePage({ params }: Props) {
  const { module: slug } = await params;
  const item = findNavItem(slug);
  if (!item) notFound();

  const Icon = item.icon;

  return (
    <>
      <PageHeader title={item.label} description={item.description} />
      <div className="grid place-items-center rounded-xl border border-dashed bg-card/50 px-6 py-24 text-center">
        <span className="mb-4 grid size-12 place-items-center rounded-xl bg-secondary text-primary">
          <Icon className="size-6" aria-hidden />
        </span>
        <p className="font-display text-xl">Not built yet</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          This module is in the sidebar so the navigation matches the platform, but its screens haven&apos;t been designed.
        </p>
      </div>
    </>
  );
}
