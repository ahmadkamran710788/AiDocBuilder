import { NextResponse } from 'next/server';
import { handle, readJson, requireCustomer } from '@/lib/api';
import { listOrgMembers } from '@/lib/auth';
import { getOrg } from '@/lib/orgs';
import { createTicket, listOrgTickets } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

/** The signed-in member's organisation, its members and its tickets. Nothing from any other organisation. */
export const GET = handle(async (req) => {
  const me = await requireCustomer(req);
  const [org, tickets, members] = await Promise.all([getOrg(me.orgId), listOrgTickets(me.orgId), listOrgMembers(me.orgId)]);
  return NextResponse.json({ org, tickets, members: members.map((m) => ({ id: m.id, name: m.name, email: m.email })) });
});

export const POST = handle(async (req) => {
  const me = await requireCustomer(req);
  const ticket = await createTicket(me, await readJson<Record<string, unknown>>(req));
  return NextResponse.json({ ticket });
});
