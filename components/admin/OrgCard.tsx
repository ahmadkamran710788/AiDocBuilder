'use client';

import { useState } from 'react';
import type { User } from '@/lib/auth';
import { api, errorMessage, postJson } from '../editor/api';
import { toast } from '../ui/Toaster';
import type { OrgWithPeople } from './OrgsAdmin';

const EMPTY = { name: '', email: '', password: '' };

/** One organisation: its members, and a form to add another. */
export function OrgCard({ org, onChanged }: { org: OrgWithPeople; onChanged: () => Promise<void> }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await postJson('/api/admin/users', { ...form, role: 'customer', orgId: org.id });
      toast(`${form.name} can now sign in for ${org.name}. Send them their password yourself.`);
      setForm(EMPTY);
      await onChanged();
    } catch (err) {
      setError(errorMessage(err, 'The member could not be added.'));
    }
    setBusy(false);
  };

  const remove = async (u: User) => {
    if (!window.confirm(`Remove ${u.name} from ${org.name}? They will no longer be able to sign in.`)) return;
    try {
      await api('/api/admin/users', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id }) });
      await onChanged();
    } catch (err) {
      setError(errorMessage(err, 'The member could not be removed.'));
    }
  };

  return (
    <div className="ed-main org-card">
      <div className="org-card-head">
        <h2>{org.name}</h2>
        <span>{[org.plan && `${org.plan} plan`, `${org.people.length} member${org.people.length === 1 ? '' : 's'}`, org.supportContact && `Support contact: ${org.supportContact}`].filter(Boolean).join(' · ')}</span>
      </div>
      <ul className="user-list">
        {org.people.length === 0 && <li className="muted">No members yet. Nobody can sign in for this organization.</li>}
        {org.people.map((u) => (
          <li key={u.id}>
            <span>
              <b>{u.name}</b>
              <small>{u.email}</small>
            </span>
            <button className="btn sm ghost" type="button" onClick={() => remove(u)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="row3">
        <label className="fld"><span>Name</span><input className="input" required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="fld"><span>Email</span><input className="input" type="email" required autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="fld"><span>Password (10+ characters)</span><input className="input" required minLength={10} autoComplete="off" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Adding…' : 'Add member'}
        </button>
      </form>
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}
