import { NextResponse } from 'next/server';
import { handle, readJson, requireUser } from '@/lib/api';
import { listOrgs } from '@/lib/orgs';
import { listAllTickets, staffReply, staffUpdate } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

/** Staff: tickets of every organisation. */
export const GET = handle(async (req) => {
  await requireUser(req);
  const [tickets, orgs] = await Promise.all([listAllTickets(), listOrgs()]);
  return NextResponse.json({ tickets, orgs });
});

/** Staff reply on a ticket. */
export const POST = handle(async (req) => {
  const me = await requireUser(req);
  const { id, text } = await readJson<{ id?: string; text?: unknown }>(req);
  return NextResponse.json({ ticket: await staffReply(me.name, String(id ?? ''), text) });
});

/** Change a ticket's status, priority or assignee. */
export const PATCH = handle(async (req) => {
  await requireUser(req);
  const { id, ...changes } = await readJson<{ id?: string; status?: unknown; assignee?: unknown; priority?: unknown }>(req);
  return NextResponse.json({ ticket: await staffUpdate(String(id ?? ''), changes) });
});
