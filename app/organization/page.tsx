import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { KbFooter } from '@/components/kb/KbFooter';
import { KbHeader } from '@/components/kb/KbHeader';
import { OrgBoard } from '@/components/org/OrgBoard';
import { getUser, listOrgMembers } from '@/lib/auth';
import { getSettings } from '@/lib/content';
import { getOrg } from '@/lib/orgs';
import { listOrgTickets } from '@/lib/tickets';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Your organization', robots: { index: false } };

/** A customer's organisation: its requests, and nothing from anyone else's. */
export default async function Organization() {
  const user = await getUser();
  if (!user) redirect('/login');
  if (user.role !== 'customer' || !user.orgId) redirect('/admin/tickets'); // staff use the admin view
  // Everything below is loaded with the organisation id from the account itself.
  const [org, tickets, members, settings] = await Promise.all([getOrg(user.orgId), listOrgTickets(user.orgId), listOrgMembers(user.orgId), getSettings()]);
  if (!org) redirect('/login');
  return (
    <div className="kb">
      <KbHeader variant="help" current="org" user={user} />
      <main className="kb-main">
        <Suspense>
          <OrgBoard org={org} tickets={tickets} me={user.name} members={members.map((m) => ({ id: m.id, name: m.name, email: m.email }))} />
        </Suspense>
      </main>
      <KbFooter settings={settings} />
    </div>
  );
}
