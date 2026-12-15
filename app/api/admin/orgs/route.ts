import { NextResponse } from 'next/server';
import { handle, readJson, requireUser } from '@/lib/api';
import { listOrgMembers } from '@/lib/auth';
import { logActivity } from '@/lib/content';
import { createOrg, listOrgs } from '@/lib/orgs';

export const dynamic = 'force-dynamic';

/** Organisations with their members. Reviewers only. */
export const GET = handle(async (req) => {
  await requireUser(req, 'reviewer');
  const orgs = await listOrgs();
  const members = await Promise.all(orgs.map((o) => listOrgMembers(o.id)));
  return NextResponse.json({ orgs: orgs.map((o, i) => ({ ...o, people: members[i] })) });
});

export const POST = handle(async (req) => {
  const me = await requireUser(req, 'reviewer');
  const b = await readJson<{ name?: string; plan?: string; supportContact?: string }>(req);
  const org = await createOrg({ name: String(b.name ?? ''), plan: b.plan, supportContact: b.supportContact });
  await logActivity(me.name, `created the organisation “${org.name}”`);
  return NextResponse.json({ org });
});
