import crypto from 'node:crypto';
import { ContentError } from './content';
import { collections, type TicketDoc, type TicketStatus } from './db';
import { AREAS, PRIORITIES, STATUSES, type Priority } from './ticket-options';

/*
 * Support tickets. A ticket belongs to one organisation (`orgId`).
 *
 * The customer functions below ALL take the organisation id of the signed-in
 * member and put it in the database filter, so a ticket of another
 * organisation behaves exactly like a ticket that does not exist.
 * The staff functions (further down) see every organisation and are only
 * called from /api/admin routes.
 */

export type Note = { kind: 'customer' | 'agent'; author: string; text: string; at: string };
export type Ticket = {
  id: string;
  key: string;
  orgId: string;
  title: string;
  area: string;
  priority: Priority;
  status: TicketStatus;
  requester: string;
  assignee: string;
  jobId: string;
  opened: string;
  updated: string;
  notes: Note[];
};

const toTicket = (t: TicketDoc): Ticket => ({
  id: t._id,
  key: t.key,
  orgId: t.orgId,
  title: t.title,
  area: t.area,
  priority: t.priority,
  status: t.status,
  requester: t.requesterName,
  assignee: t.assignee,
  jobId: t.jobId,
  opened: new Date(t.createdAt).toISOString(),
  updated: new Date(t.updatedAt).toISOString(),
  notes: t.notes.map((n) => ({ kind: n.kind, author: n.authorName, text: n.text, at: new Date(n.at).toISOString() })),
});

const text = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);
function noteText(value: unknown): string {
  const t = text(value, 5000);
  if (!t) throw new ContentError('Write a comment first.');
  return t;
}

async function nextKey(): Promise<string> {
  const { counters } = await collections();
  const row = await counters.findOneAndUpdate({ _id: 'ticket' }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
  return `SUP-${100 + (row?.seq ?? 1)}`;
}

/* ---------- customers: always scoped to their own organisation ---------- */

type Member = { id: string; name: string; orgId: string };

export async function listOrgTickets(orgId: string): Promise<Ticket[]> {
  const { tickets } = await collections();
  return (await tickets.find({ orgId }).sort({ updatedAt: -1 }).toArray()).map(toTicket);
}

export async function createTicket(member: Member, input: { title?: unknown; description?: unknown; area?: unknown; priority?: unknown; jobId?: unknown }): Promise<Ticket> {
  const title = text(input.title, 160);
  const description = text(input.description, 5000);
  if (!title) throw new ContentError('Give the request a short title.');
  if (!description) throw new ContentError('Describe the problem or request.');
  const area = AREAS.find((a) => a === input.area) ?? 'Other';
  const priority = PRIORITIES.find((p) => p === input.priority) ?? 'Normal';
  const now = new Date();
  const doc: TicketDoc = {
    _id: crypto.randomUUID(),
    key: await nextKey(),
    orgId: member.orgId,
    title,
    area,
    priority,
    status: 'new',
    requesterId: member.id,
    requesterName: member.name,
    assignee: '',
    jobId: text(input.jobId, 60),
    jiraKey: '',
    createdAt: now,
    updatedAt: now,
    notes: [{ kind: 'customer', authorName: member.name, text: description, at: now }],
  };
  const { tickets } = await collections();
  await tickets.insertOne(doc);
  return toTicket(doc);
}

/** A member comments on a ticket of their own organisation. Commenting re-opens a waiting or resolved ticket. */
export async function addCustomerNote(member: Member, ticketId: string, value: unknown): Promise<Ticket> {
  const { tickets } = await collections();
  const now = new Date();
  const own = { _id: String(ticketId), orgId: member.orgId };
  const updated = await tickets.findOneAndUpdate(
    own,
    { $push: { notes: { kind: 'customer', authorName: member.name, text: noteText(value), at: now } }, $set: { updatedAt: now } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new ContentError('That request does not exist.', 404);
  if (updated.status === 'waiting' || updated.status === 'resolved') {
    await tickets.updateOne(own, { $set: { status: 'progress' } });
    updated.status = 'progress';
  }
  return toTicket(updated);
}

/* ---------- staff: every organisation (only reachable through /api/admin) ---------- */

export async function listAllTickets(): Promise<Ticket[]> {
  const { tickets } = await collections();
  return (await tickets.find().sort({ updatedAt: -1 }).limit(500).toArray()).map(toTicket);
}

export async function staffReply(staffName: string, ticketId: string, value: unknown): Promise<Ticket> {
  const { tickets } = await collections();
  const now = new Date();
  const updated = await tickets.findOneAndUpdate(
    { _id: String(ticketId) },
    { $push: { notes: { kind: 'agent', authorName: `${staffName} · Support`, text: noteText(value), at: now } }, $set: { updatedAt: now } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new ContentError('That request does not exist.', 404);
  return toTicket(updated);
}

export async function staffUpdate(ticketId: string, input: { status?: unknown; assignee?: unknown; priority?: unknown }): Promise<Ticket> {
  const set: Partial<TicketDoc> = { updatedAt: new Date() };
  if (input.status !== undefined) {
    const status = STATUSES.find((s) => s === input.status);
    if (!status) throw new ContentError('Unknown status.');
    set.status = status;
  }
  if (input.priority !== undefined) {
    const priority = PRIORITIES.find((p) => p === input.priority);
    if (!priority) throw new ContentError('Unknown priority.');
    set.priority = priority;
  }
  if (input.assignee !== undefined) set.assignee = text(input.assignee, 60);
  const { tickets } = await collections();
  const updated = await tickets.findOneAndUpdate({ _id: String(ticketId) }, { $set: set }, { returnDocument: 'after' });
  if (!updated) throw new ContentError('That request does not exist.', 404);
  return toTicket(updated);
}
