'use client';

import { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Patient, PatientStatus } from '@/lib/api';
import { getAlertLevel } from '@/lib/clinical-flags';
import { formatDateTime, initials, maskPhone } from '@/lib/format';
import { cn } from '@/lib/utils';
import { STATUS_META, StatusBadge } from './status-badge';

type Filter = 'all' | PatientStatus;

const FILTERS: Filter[] = ['all', 'waiting', 'in-consultation', 'admitted', 'scheduled', 'discharged'];

function matches(patient: Patient, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/\D/g, '');
  return (
    patient.name.toLowerCase().includes(q) ||
    patient.uhid.toLowerCase().includes(q) ||
    (digits.length >= 3 && patient.phone.replace(/\D/g, '').includes(digits))
  );
}

function AlertDot({ patient }: { patient: Patient }) {
  const level = getAlertLevel(patient);
  if (level === 'none') return <span aria-hidden className="block size-2 shrink-0" />;

  const detail = [
    patient.allergies.length ? `Allergies: ${patient.allergies.join(', ')}` : null,
    patient.conditions.length ? `Conditions: ${patient.conditions.join(', ')}` : null,
  ].filter(Boolean);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          role="img"
          aria-label={level === 'critical' ? 'High-risk patient' : 'Caution: documented allergy'}
          className={cn('block size-2 shrink-0 cursor-help rounded-full', level === 'critical' ? 'bg-destructive ring-4 ring-destructive/15' : 'bg-warning')}
        />
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-xs">
        {detail.map((d) => (
          <p key={d}>{d}</p>
        ))}
      </TooltipContent>
    </Tooltip>
  );
}

export function PatientsTable({ patients, initialQuery = '' }: { patients: Patient[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>('all');

  const searched = useMemo(() => patients.filter((p) => matches(p, query)), [patients, query]);
  const visible = useMemo(() => searched.filter((p) => filter === 'all' || p.status === filter), [searched, filter]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: searched.length, waiting: 0, 'in-consultation': 0, admitted: 0, scheduled: 0, discharged: 0 };
    for (const p of searched) c[p.status] += 1;
    return c;
  }, [searched]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, UHID or phone…"
            aria-label="Filter patients"
            className="h-9 bg-card pl-9"
          />
        </div>
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
                )}
              >
                {f === 'all' ? 'All' : STATUS_META[f].label}
                <span className={cn('ml-1.5 tabular-nums', active ? 'text-primary-foreground/70' : 'text-muted-foreground/70')}>{counts[f]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-10" />
              <TableHead>Patient</TableHead>
              <TableHead>UHID</TableHead>
              <TableHead className="hidden lg:table-cell">Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Last visit</TableHead>
              <TableHead className="hidden xl:table-cell">Phone</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="pr-0 pl-4">
                  <AlertDot patient={p} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
                      {initials(p.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.age}y · {p.sex === 'M' ? 'Male' : p.sex === 'F' ? 'Female' : 'Other'}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{p.uhid}</TableCell>
                <TableCell className="hidden lg:table-cell">
                  <p className="text-sm">{p.department}</p>
                  <p className="text-xs text-muted-foreground">{p.doctor}</p>
                </TableCell>
                <TableCell>
                  <StatusBadge status={p.status} />
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground tabular-nums md:table-cell">{formatDateTime(p.lastVisit)}</TableCell>
                <TableCell className="hidden font-mono text-xs text-muted-foreground xl:table-cell">{maskPhone(p.phone)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {visible.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <SearchX aria-hidden className="size-8 text-muted-foreground/60" />
            <p className="font-display text-lg">No patients match</p>
            <p className="text-sm text-muted-foreground">Try a different name, UHID or clear the status filter.</p>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground" aria-live="polite">
        Showing {visible.length} of {patients.length} patients
      </p>
    </div>
  );
}
