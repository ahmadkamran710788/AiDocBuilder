'use client';

import { AddNoteForm } from './AddNoteForm';
import { dateLong } from './format';
import { NoteItem } from './NoteItem';
import { StaffControls } from './StaffControls';
import type { TicketBoard } from './useTickets';

/** Right-hand panel: the selected ticket's facts, its comments, and the comment box. */
export function TicketDetail({ board, orgName }: { board: TicketBoard; orgName: string }) {
  const t = board.selected;
  const staff = board.mode === 'staff';
  if (!t) {
    return (
      <aside aria-label="Ticket notes" className="org-detail">
        <p className="none">Select a ticket to see its notes.</p>
      </aside>
    );
  }
  return (
    <aside aria-label="Ticket notes" className="org-detail">
      <div className="facts">
        <span className="key">{t.key}</span>
        <h2>{t.title}</h2>
        <dl>
          <div><dt>Requester</dt><dd>{t.requester}</dd></div>
          <div><dt>Assignee</dt><dd>{t.assignee || 'Unassigned'}</dd></div>
          <div><dt>Request type</dt><dd>{t.area}</dd></div>
          <div><dt>Priority</dt><dd>{t.priority}</dd></div>
          <div><dt>Job ID</dt><dd className="mono">{t.jobId || '—'}</dd></div>
          <div><dt>Opened</dt><dd suppressHydrationWarning>{dateLong(t.opened)}</dd></div>
          <div><dt>Shared with</dt><dd>{orgName}</dd></div>
          <div><dt>Service desk</dt><dd>AIDocBuilder Support</dd></div>
        </dl>
        {staff && <StaffControls board={board} ticket={t} />}
      </div>
      <div className="thread">
        <h3>Activity &amp; comments ({t.notes.length})</h3>
        {t.notes.map((n, i) => (
          <NoteItem key={i} note={n} />
        ))}
      </div>
      <AddNoteForm
        label={staff ? 'Reply as support' : 'Add a comment'}
        hint={staff ? `Visible to everyone at ${orgName}.` : `Visible to the support team and everyone at ${orgName} this request is shared with.`}
        button={staff ? 'Send reply' : 'Add note'}
        busy={board.busy}
        onAdd={board.addNote}
      />
    </aside>
  );
}
