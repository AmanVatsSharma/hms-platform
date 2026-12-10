'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Building2, ChevronsUpDown, LogOut, Menu, Search, UserRound } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { Facility } from '@/lib/api';
import { initials } from '@/lib/format';
import { Brand } from './brand';
import { NavList } from './nav-list';

const USER = { name: 'Dr. Rohan Mehta', role: 'General Medicine' };

export function Topbar({ facilities }: { facilities: Facility[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [facilityId, setFacilityId] = useState(facilities[0]?.id ?? '');
  const facility = facilities.find((f) => f.id === facilityId);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-8">
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Browse HMS modules</SheetDescription>
          <div className="flex h-16 items-center border-b border-sidebar-border px-5">
            <Brand inverted />
          </div>
          <ScrollArea className="h-[calc(100dvh-4rem)] pt-5">
            <NavList onNavigate={() => setMobileOpen(false)} />
          </ScrollArea>
        </SheetContent>
      </Sheet>

      {/* Facility switcher — the tenant/facility context every query is scoped to */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-9 max-w-[16rem] gap-2 bg-card px-3 font-normal">
            <Building2 className="size-4 text-primary" />
            <span className="truncate text-[13px] font-medium">{facility?.name}</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">· {facility?.city}</span>
            <ChevronsUpDown className="size-3.5 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground">
            Switch facility
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={facilityId} onValueChange={setFacilityId}>
            {facilities.map((f) => (
              <DropdownMenuRadioItem key={f.id} value={f.id}>
                <span className="flex flex-col">
                  <span className="text-[13px] font-medium">{f.name}</span>
                  <span className="text-xs text-muted-foreground">{f.city}</span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <form action="/patients" method="get" role="search" className="relative ml-auto hidden w-full max-w-sm md:block">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          type="search"
          placeholder="Search patients by name, UHID or phone…"
          aria-label="Search patients"
          className="h-9 bg-card pl-9"
        />
      </form>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="ml-auto h-10 gap-2.5 px-1.5 md:ml-0" aria-label="Account menu">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary text-[11px] font-semibold text-primary-foreground">
                {initials(USER.name.replace('Dr. ', ''))}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-left leading-tight lg:block">
              <span className="block text-[13px] font-medium">{USER.name}</span>
              <span className="block text-[11px] text-muted-foreground">{USER.role}</span>
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="font-normal">
            <span className="block text-[13px] font-medium">{USER.name}</span>
            <span className="block text-xs text-muted-foreground">{USER.role}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>
            <UserRound /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/login">
              <LogOut /> Sign out
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
