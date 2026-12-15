import { NextResponse } from 'next/server';
import { handle, readJson, requireCustomer } from '@/lib/api';
import { addCustomerNote } from '@/lib/tickets';

export const dynamic = 'force-dynamic';

/** A member comments on a ticket. A ticket of another organisation answers "does not exist". */
export const POST = handle(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const me = await requireCustomer(req);
  const { text } = await readJson<{ text?: unknown }>(req);
  const ticket = await addCustomerNote(me, (await ctx.params).id, text);
  return NextResponse.json({ ticket });
});
