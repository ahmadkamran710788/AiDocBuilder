import type { Metadata } from 'next';
import { OrgsAdmin } from '@/components/admin/OrgsAdmin';
import { listOrgMembers } from '@/lib/auth';
import { staffPage } from '@/lib/guard';
import { listOrgs } from '@/lib/orgs';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Organizations · Admin', robots: { index: false } };

export default async function AdminOrganizations() {
  const user = await staffPage('reviewer');
  const orgs = await listOrgs();
  const people = await Promise.all(orgs.map((o) => listOrgMembers(o.id)));
  return <OrgsAdmin user={user} initial={orgs.map((o, i) => ({ ...o, people: people[i] }))} />;
}
