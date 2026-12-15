import { NextResponse } from 'next/server';
import { handle, readJson, requireUser } from '@/lib/api';
import { logActivity } from '@/lib/content';
import { deleteResource, listResources, saveResource, type ResourceInput } from '@/lib/resources';

export const dynamic = 'force-dynamic';

/** Library items, drafts included. */
export const GET = handle(async (req) => {
  await requireUser(req);
  return NextResponse.json({ resources: await listResources(false) });
});

/** Create or update a library item. */
export const POST = handle(async (req) => {
  const me = await requireUser(req);
  const input = await readJson<ResourceInput>(req);
  const resource = await saveResource(input, me.name);
  await logActivity(me.name, `${input.id ? 'updated' : 'added'} the ${resource.format} “${resource.title}” in the library`);
  return NextResponse.json({ resource });
});

export const DELETE = handle(async (req) => {
  const me = await requireUser(req);
  const { id } = await readJson<{ id?: string }>(req);
  const resource = await deleteResource(String(id ?? ''));
  await logActivity(me.name, `removed “${resource.title}” from the library`);
  return NextResponse.json({ ok: true });
});
