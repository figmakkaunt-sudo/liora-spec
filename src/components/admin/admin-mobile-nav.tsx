'use client';

import { Menu } from 'lucide-react';
import { useState } from 'react';

import { AdminNav } from '@/components/admin/admin-nav';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

/** Меню админки на узких экранах (TECH.md §4.11: «бургер для меню»). */
export function AdminMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Меню админки" className="lg:hidden">
          <Menu strokeWidth={1.5} aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-4 data-[side=left]:w-72">
        <SheetHeader className="p-0 pb-2">
          <SheetTitle>Админ-панель</SheetTitle>
        </SheetHeader>
        <AdminNav
          onNavigate={() => {
            setOpen(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
