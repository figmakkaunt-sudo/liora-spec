import { Gem, Package, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { AdminPageHeader } from '@/components/admin/admin-page-header';
import { getServices } from '@/server/container';

// у страницы того же сегмента, что и layout, шаблон заголовка админки не применяется
export const metadata: Metadata = { title: { absolute: 'Обзор — админ-панель LIORA' } };

/** Главная админки (TECH.md §4.11): плитки-ссылки с количеством записей, без графиков. */
export default function AdminHomePage() {
  const overview = getServices().adminOverview.overview();

  return (
    <>
      <AdminPageHeader title="Обзор" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Tile
          href="/admin/orders?status=new"
          icon={<Package strokeWidth={1.5} aria-hidden="true" />}
          label="Новые заказы"
          value={overview.newOrders}
        />
        <Tile
          href="/admin/products"
          icon={<Gem strokeWidth={1.5} aria-hidden="true" />}
          label="Товары"
          value={overview.products}
          note={`на витрине: ${String(overview.activeProducts)}`}
        />
        <Tile
          href="/admin/users?role=customer"
          icon={<Users strokeWidth={1.5} aria-hidden="true" />}
          label="Покупатели"
          value={overview.customers}
        />
      </div>
    </>
  );
}

function Tile(props: {
  href: string;
  icon: ReactNode;
  label: string;
  value: number;
  note?: string;
}) {
  return (
    <Link
      href={props.href}
      className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-bg p-5 transition-colors hover:border-border hover:bg-surface-warm focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex items-center gap-2 text-sm text-text-muted [&_svg]:size-4">
        {props.icon}
        {props.label}
      </span>
      <span className="text-3xl font-medium">{props.value}</span>
      {props.note && <span className="text-xs text-text-muted">{props.note}</span>}
    </Link>
  );
}
