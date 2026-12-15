'use client';

import type { Ticket } from '@/lib/tickets';
import { timeAgo } from './format';
import { NoteItem } from './NoteItem';
import { StatusBadge } from './StatusBadge';

type Props = { ticket: Ticket; selected: boolean; showNotes: boolean; orgName?: string; onPick: () => void };

export function TicketRow({ ticket: t, selected, showNotes, orgName, onPick }: Props) {
  return (
    <li>
      <button type="button" onClick={onPick} className={`org-row${selected ? ' on' : ''}`} aria-expanded={selected}>
        <div className="top">
          <span className="key">{t.key}</span>
          <StatusBadge status={t.status} />
          {t.priority === 'Urgent' && <span className="org-badge urgent">Urgent</span>}
          <span className="notes">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
            </svg>
            {t.notes.length} note{t.notes.length === 1 ? '' : 's'}
          </span>
        </div>
        <span className="title">{t.title}</span>
        <span className="meta" suppressHydrationWarning>
          {orgName ? `${orgName} · ` : ''}
          {t.requester} · {t.area} · {t.priority} priority · updated {timeAgo(t.updated)}
        </span>
      </button>
      {showNotes && (
        <div className="org-inline-notes">
          {t.notes.map((n, i) => (
            <NoteItem key={i} note={n} />
          ))}
        </div>
      )}
    </li>
  );
}
