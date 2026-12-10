import type { Metadata } from 'next';
import { UserPlus } from 'lucide-react';
import { PatientsTable } from '@/components/patients/patients-table';
import { PageHeader } from '@/components/shell/page-header';
import { Button } from '@/components/ui/button';
import { listPatients } from '@/lib/api';

export const metadata: Metadata = { title: 'Patients' };

export default async function PatientsPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  // Next 16: searchParams is async. Header search submits ?q=…
  const { q } = await searchParams;
  const initialQuery = Array.isArray(q) ? (q[0] ?? '') : (q ?? '');
  const patients = await listPatients();

  return (
    <>
      <PageHeader
        eyebrow="Clinical"
        title="Patients"
        description="Everyone registered at this facility. Phone numbers are masked in lists."
        actions={
          <Button disabled title="Registration screen is the next one to build">
            <UserPlus /> Register patient
          </Button>
        }
      />
      {/* key resets table state when the header search navigates with a new ?q= */}
      <PatientsTable key={initialQuery} patients={patients} initialQuery={initialQuery} />
    </>
  );
}
