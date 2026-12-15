'use client';

import { useState } from 'react';
import { AREAS, PRIORITIES } from '@/lib/ticket-options';
import type { NewTicket } from './useTickets';

type Props = { busy: boolean; onClose: () => void; onSubmit: (input: NewTicket) => Promise<boolean> };

export function SubmitTicketModal({ busy, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<NewTicket>({ title: '', description: '', area: AREAS[0], priority: 'Normal', jobId: '' });
  const set = (patch: Partial<NewTicket>) => setForm((f) => ({ ...f, ...patch }));
  return (
    <form
      className="org-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await onSubmit(form)) onClose();
      }}
    >
      <h2>Submit a ticket</h2>
      <p className="help">Your request goes to AIDocBuilder support. Everyone in your organization can follow it here.</p>
      <label className="fld">
        <span>Title</span>
        <input autoFocus required maxLength={160} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Short summary of the problem or request" />
      </label>
      <div className="two-fields">
        <label className="fld">
          <span>Request type</span>
          <select value={form.area} onChange={(e) => set({ area: e.target.value })}>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span>Priority</span>
          <select value={form.priority} onChange={(e) => set({ priority: e.target.value })}>
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="fld">
        <span>What happened?</span>
        <textarea required maxLength={5000} value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="What you did, what you expected, and what happened instead." style={{ minHeight: 130, fontFamily: 'inherit', fontSize: 14 }} />
      </label>
      <label className="fld">
        <span>Job ID (optional)</span>
        <input maxLength={60} value={form.jobId} onChange={(e) => set({ jobId: e.target.value })} placeholder="job_9f2c1a" />
      </label>
      <div className="row">
        <button className="btn" type="button" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button className="btn primary" type="submit" disabled={busy || !form.title.trim() || !form.description.trim()}>
          {busy ? 'Sending…' : 'Submit ticket'}
        </button>
      </div>
    </form>
  );
}
