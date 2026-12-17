import type { Metadata } from 'next';

import { ProfileForm } from '@/components/account/profile-form';
import { requireUser } from '@/server/session';

export const metadata: Metadata = { title: 'Профиль' };

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <section aria-labelledby="profile-title">
      <h2 id="profile-title" className="mb-6 font-display text-title lg:text-title-lg">
        Профиль
      </h2>
      <ProfileForm user={user} />
    </section>
  );
}
