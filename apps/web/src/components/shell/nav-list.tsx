'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DASHBOARD_ITEM, NAV_GROUPS, type NavItem } from '@/lib/nav';
import { cn } from '@/lib/utils';

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const Icon = item.icon;

  return (
    <li>
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium text-sidebar-foreground/75 transition-colors',
          'hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-sidebar-primary',
          active && 'bg-sidebar-accent text-sidebar-foreground',
        )}
      >
        {active && <span aria-hidden className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-sidebar-primary" />}
        <Icon
          className={cn(
            'size-4 shrink-0 text-sidebar-muted transition-colors group-hover:text-sidebar-foreground',
            active && 'text-sidebar-primary',
          )}
        />
        {item.label}
      </Link>
    </li>
  );
}

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Primary" className="flex flex-col gap-6 px-3 pb-6">
      <ul>
        <NavLink item={DASHBOARD_ITEM} onNavigate={onNavigate} />
      </ul>
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-muted">
            {group.label}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <NavLink key={item.href} item={item} onNavigate={onNavigate} />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
