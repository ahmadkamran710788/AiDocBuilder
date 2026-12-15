import type { Metadata } from 'next';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { StaffBoard } from '@/components/org/StaffBoard';
import { staffPage } from '@/lib/guard';
import { listOrgs } from '@/lib/orgs';
import { listAllTickets } from '@/lib/tickets';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Tickets · Admin', robots: { index: false } };

/** Staff: tickets of every organisation. */
export default async function AdminTickets() {
  const user = await staffPage();
  const [tickets, orgs] = await Promise.all([listAllTickets(), listOrgs()]);
  return (
    <>
      <AdminTopBar user={user} active="tickets" />
      <div className="kb admin-kb">
        <StaffBoard orgs={orgs} tickets={tickets} />
      </div>
    </>
  );
}
