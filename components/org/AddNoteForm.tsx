'use client';

import { useState } from 'react';

type Props = { label: string; hint: string; button: string; busy: boolean; onAdd: (text: string) => Promise<boolean> };

export function AddNoteForm({ label, hint, button, busy, onAdd }: Props) {
  const [draft, setDraft] = useState('');
  return (
    <form
      className="org-add"
      onSubmit={async (e) => {
        e.preventDefault();
        const text = draft.trim();
        if (text && (await onAdd(text))) setDraft('');
      }}
    >
      <label htmlFor="org-note">{label}</label>
      <p>{hint}</p>
      <textarea id="org-note" rows={3} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a note…" maxLength={5000} />
      <div>
        <button type="submit" disabled={busy || !draft.trim()}>
          {button}
        </button>
      </div>
    </form>
  );
}
