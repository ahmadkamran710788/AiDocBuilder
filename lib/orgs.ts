import { ContentError, slugify } from './content';
import { collections } from './db';

export type Org = { id: string; name: string; plan: string; supportContact: string; members: number };

export async function getOrg(id: string): Promise<Org | null> {
  const { orgs, users } = await collections();
  const row = await orgs.findOne({ _id: id });
  if (!row) return null;
  return { id: row._id, name: row.name, plan: row.plan, supportContact: row.supportContact, members: await users.countDocuments({ role: 'customer', orgId: row._id }) };
}

export async function listOrgs(): Promise<Org[]> {
  const { orgs, users } = await collections();
  const [rows, counts] = await Promise.all([
    orgs.find().sort({ name: 1 }).toArray(),
    users.aggregate<{ _id: string; n: number }>([{ $match: { role: 'customer' } }, { $group: { _id: '$orgId', n: { $sum: 1 } } }]).toArray(),
  ]);
  const members = new Map(counts.map((c) => [c._id, c.n]));
  return rows.map((o) => ({ id: o._id, name: o.name, plan: o.plan, supportContact: o.supportContact, members: members.get(o._id) ?? 0 }));
}

export async function createOrg(input: { name: string; plan?: string; supportContact?: string }): Promise<Org> {
  const name = input.name.trim().slice(0, 80);
  if (!name) throw new ContentError('Give the organisation a name.');
  const { orgs } = await collections();
  const base = slugify(name);
  for (let n = 1; n < 200; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    try {
      await orgs.insertOne({ _id: id, name, plan: (input.plan ?? '').trim().slice(0, 40), supportContact: (input.supportContact ?? '').trim().slice(0, 80), createdAt: new Date() });
      return { id, name, plan: (input.plan ?? '').trim(), supportContact: (input.supportContact ?? '').trim(), members: 0 };
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e; // id taken: try the next
    }
  }
  throw new ContentError('Could not create the organisation. Try another name.', 409);
}
