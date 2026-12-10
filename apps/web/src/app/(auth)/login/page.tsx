import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';
import { Brand } from '@/components/shell/brand';

export const metadata: Metadata = { title: 'Sign in' };

const POINTS = [
  'One sign-in across every facility you work in',
  'Role-based access — every view audited by default',
  'Built for a single clinic or a multi-hospital group',
];

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Hero */}
      <section className="grain relative hidden overflow-hidden bg-sidebar text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-primary/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-52 -left-24 size-[28rem] rounded-full bg-saffron/10 blur-3xl"
        />

        <Brand inverted className="relative z-10" />

        <div className="relative z-10 max-w-xl">
          <h1 className="rise text-[3.4rem] leading-[1.05] font-medium text-balance" style={{ '--i': 0 } as React.CSSProperties}>
            Every patient.
            <br />
            Every ward.
            <br />
            <em className="font-normal text-saffron italic">One record.</em>
          </h1>

          <svg viewBox="0 0 600 120" aria-hidden className="mt-10 h-24 w-full max-w-lg overflow-visible">
            <path
              d="M0 70 H170 l18 -8 l16 8 H236 l14 -44 l30 92 l26 -112 l24 78 l14 -14 H600"
              pathLength={1}
              fill="none"
              stroke="var(--saffron)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ecg-draw"
            />
          </svg>

          <ul className="mt-10 flex flex-col gap-3.5 text-[15px] text-sidebar-foreground/80">
            {POINTS.map((p, i) => (
              <li key={p} className="rise flex items-start gap-3" style={{ '--i': i + 3 } as React.CSSProperties}>
                <span aria-hidden className="mt-[9px] h-px w-5 shrink-0 bg-saffron" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-sidebar-muted">Demo environment · sample data only</p>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <Brand className="mb-10 lg:hidden" />
          <h2 className="text-[2rem] leading-tight font-medium">Welcome back</h2>
          <p className="mt-2 mb-8 text-sm text-muted-foreground">Sign in to continue to your facility workspace.</p>
          <LoginForm />
          <p className="mt-8 text-center text-xs text-muted-foreground">
            Authorised clinical staff only. Access is logged and monitored.
          </p>
        </div>
      </section>
    </main>
  );
}
