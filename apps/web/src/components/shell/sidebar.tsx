import { ScrollArea } from '@/components/ui/scroll-area';
import { Brand } from './brand';
import { NavList } from './nav-list';

/** Desktop sidebar. The mobile equivalent lives in <Topbar> as a Sheet. */
export function Sidebar() {
  return (
    <aside className="grain sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
      <div className="relative z-10 flex h-16 shrink-0 items-center border-b border-sidebar-border px-5">
        <Brand inverted />
      </div>
      <ScrollArea className="relative z-10 min-h-0 flex-1 pt-5">
        <NavList />
      </ScrollArea>
      <div className="relative z-10 border-t border-sidebar-border px-5 py-4">
        <p className="flex items-center gap-2 text-[11px] text-sidebar-muted">
          <span aria-hidden className="size-1.5 rounded-full bg-sidebar-primary" />
          Demo data — not connected to the API
        </p>
      </div>
    </aside>
  );
}
