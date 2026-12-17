import type { Metadata } from 'next';

import { ScriptHeading } from '@/components/common/script-heading';
import { CheckoutView } from '@/components/shop/checkout/checkout-view';
import { getCurrentUser } from '@/server/session';
import { fullName } from '@/shared/utils/full-name';

export const metadata: Metadata = {
  title: 'Оформление заказа',
  robots: { index: false },
};

/** Оформление заказа (TECH.md §4.7): авторизованному — контакты из профиля. */
export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const defaults = {
    customerName: user ? fullName(user.firstName, user.lastName) : '',
    phone: user?.phone ?? '',
    email: user?.email ?? '',
  };

  return (
    <div className="container-shop pt-6 pb-section lg:pt-10 lg:pb-section-lg">
      <ScriptHeading as="h1">Оформление заказа</ScriptHeading>
      <CheckoutView defaults={defaults} signedIn={user !== null} />
    </div>
  );
}
