'use client';

import { useState } from 'react';
import type { User } from '@/lib/auth';
import type { Org } from '@/lib/orgs';
import { api, errorMessage, postJson } from '../editor/api';
import { toast } from '../ui/Toaster';
import { AdminTopBar } from './AdminTopBar';
import { OrgCard } from './OrgCard';

export type OrgWithPeople = Org & { people: User[] };

/** Admin screen: customer organisations and the people who can sign in for each. Reviewers only. */
export function OrgsAdmin({ user, initial }: { user: User; initial: OrgWithPeople[] }) {
  const [orgs, setOrgs] = useState(initial);
  const [form, setForm] = useState({ name: '', plan: '', supportContact: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reload = async () => setOrgs((await api<{ orgs: OrgWithPeople[] }>('/api/admin/orgs')).orgs);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { org } = await postJson<{ org: Org }>('/api/admin/orgs', form);
      setForm({ name: '', plan: '', supportContact: '' });
      await reload();
      toast(`Created “${org.name}”. Add its members below.`);
    } catch (err) {
      setError(errorMessage(err, 'The organisation could not be created.'));
    }
    setBusy(false);
  };

  return (
    <>
      <AdminTopBar user={user} active="organizations" />
      <section className="editor lib-admin">
        <div className="lib-admin-head">
          <div>
            <h1>Organizations</h1>
            <p>Each customer organization has its own members and its own tickets. Members of one organization can never see another&apos;s.</p>
          </div>
        </div>
        <form className="ed-main org-new" onSubmit={create}>
          <b>New organization</b>
          <div className="row3">
            <label className="fld"><span>Name</span><input className="input" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Northwind Logistics" /></label>
            <label className="fld"><span>Plan (optional)</span><input className="input" maxLength={40} value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} placeholder="Enterprise" /></label>
            <label className="fld"><span>Support contact (optional)</span><input className="input" maxLength={80} value={form.supportContact} onChange={(e) => setForm({ ...form, supportContact: e.target.value })} placeholder="Priya Shah" /></label>
            <button className="btn primary" type="submit" disabled={busy || !form.name.trim()}>
              {busy ? 'Creating…' : 'Create'}
            </button>
          </div>
          {error && <div className="form-error">{error}</div>}
        </form>
        {orgs.length === 0 && <div className="ed-main"><div className="ed-blank"><b>No organizations yet</b><span>Create one above, then add the people who should be able to sign in for it.</span></div></div>}
        {orgs.map((o) => (
          <OrgCard key={o.id} org={o} onChanged={reload} />
        ))}
      </section>
    </>
  );
}
