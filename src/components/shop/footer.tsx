import Link from 'next/link';
import type { ReactNode } from 'react';

import { Logo } from '@/components/common/logo';
import { SectionDivider } from '@/components/common/section-divider';
import { SocialIcon } from '@/components/common/social-icon';
import { SubscribeDialog } from '@/components/shop/subscribe-dialog';
import { cn } from '@/lib/utils';
import {
  FOOTER_MENU,
  FOOTER_SUPPORT,
  PRIVACY_LINK,
  type NavLink,
} from '@/shared/constants/navigation';
import { SOCIAL_LINKS, STORE } from '@/shared/constants/store';

/**
 * Подвал витрины. Desktop — пять колонок, mobile — логотип и две колонки
 * (design/mobile/01-home-overview.png, правый экран). Блоки общие для обеих раскладок.
 */
export function Footer() {
  return (
    <footer className="mt-section lg:mt-section-lg">
      <div className="container-shop">
        <SectionDivider />
        <DesktopFooter />
        <MobileFooter />
      </div>
    </footer>
  );
}

function DesktopFooter() {
  return (
    <div className="hidden grid-cols-[1.3fr_1.1fr_1.3fr_0.8fr_1fr] gap-8 py-14 lg:grid">
      <div className="flex flex-col justify-between gap-10">
        <Logo align="start" />
        <div className="flex flex-col gap-1">
          <Copyright />
          <span>Все права защищены</span>
          <PrivacyLink />
        </div>
      </div>
      <div className="flex flex-col items-start gap-3">
        <WriteUsLink />
        <SubscribeButton />
        <SocialLinks className="mt-1" />
        <Contacts />
      </div>
      <div className="flex flex-col gap-8">
        <AddressBlock />
        <ScheduleBlock />
      </div>
      <LinksBlock title="Меню" links={FOOTER_MENU} />
      <LinksBlock title="Поддержка" links={FOOTER_SUPPORT} />
    </div>
  );
}

function MobileFooter() {
  return (
    <div className="py-10 lg:hidden">
      <div className="flex justify-center">
        <Logo />
      </div>
      <div className="mt-8 grid grid-cols-[1.25fr_1fr] gap-x-5">
        <div className="flex flex-col gap-6">
          <FooterBlock title="Контакты">
            <Contacts />
            <WriteUsLink className="mt-3" />
          </FooterBlock>
          <AddressBlock />
          <ScheduleBlock />
        </div>
        <div className="flex flex-col justify-between gap-8">
          <LinksBlock title="Поддержка" links={FOOTER_SUPPORT} />
          <div className="flex flex-col items-start gap-2">
            <SubscribeButton variant="text" />
            <SocialLinks />
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-1">
        <PrivacyLink />
        <p>
          <Copyright /> Все права защищены
        </p>
      </div>
    </div>
  );
}

function FooterBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-display text-body-lg font-medium">{title}</h2>
      <div className="flex flex-col items-start gap-1.5">{children}</div>
    </div>
  );
}

function LinksBlock({ title, links }: { title: string; links: readonly NavLink[] }) {
  return (
    <FooterBlock title={title}>
      <ul className="flex flex-col gap-1.5">
        {links.map((link) => (
          <li key={link.href}>
            <FooterLink href={link.href}>{link.label}</FooterLink>
          </li>
        ))}
      </ul>
    </FooterBlock>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="transition-colors duration-200 hover:text-link">
      {children}
    </Link>
  );
}

function AddressBlock() {
  return (
    <FooterBlock title="Адрес">
      <address className="not-italic">
        {STORE.addressLines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>
    </FooterBlock>
  );
}

function ScheduleBlock() {
  return (
    <FooterBlock title="График работы">
      <span>
        {STORE.schedule.days}: <span className="whitespace-nowrap">{STORE.schedule.hours}</span>
      </span>
    </FooterBlock>
  );
}

function Contacts() {
  return (
    <div className="flex flex-col gap-1">
      <a href={STORE.phoneHref} className="hover:text-link">
        {STORE.phone}
      </a>
      <a href={`mailto:${STORE.email}`} className="hover:text-link">
        {STORE.email}
      </a>
    </div>
  );
}

const OUTLINE_BUTTON_CLASSES =
  'inline-flex h-9 items-center rounded-field border border-border px-4 transition-colors duration-200 hover:bg-accent-soft';

function WriteUsLink({ className }: { className?: string }) {
  return (
    <a href={`mailto:${STORE.email}`} className={cn(OUTLINE_BUTTON_CLASSES, className)}>
      Написать письмо
    </a>
  );
}

/** «Подписаться» — модалка-заглушка (TECH.md §4.1) */
function SubscribeButton({ variant = 'outline' }: { variant?: 'outline' | 'text' }) {
  return (
    <SubscribeDialog
      triggerClassName={
        variant === 'outline'
          ? OUTLINE_BUTTON_CLASSES
          : 'border-b border-accent pb-0.5 font-display text-body-lg font-medium'
      }
    />
  );
}

function SocialLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('-ml-1.5 flex items-center gap-0.5', className)}>
      {SOCIAL_LINKS.map((social) => (
        <li key={social.network}>
          <a
            href={social.href}
            aria-label={social.label}
            className="inline-flex size-8 items-center justify-center rounded-pill transition-colors duration-200 hover:text-link"
          >
            <SocialIcon network={social.network} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Copyright() {
  return (
    <span>
      © {new Date().getFullYear()} {STORE.name}
    </span>
  );
}

function PrivacyLink() {
  return <FooterLink href={PRIVACY_LINK.href}>{PRIVACY_LINK.label}</FooterLink>;
}
