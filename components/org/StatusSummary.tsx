'use client';

import { STATUS_LABEL } from './format';
import type { StatusFilter, TicketBoard } from './useTickets';

const CARDS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All requests' },
  { id: 'new', label: STATUS_LABEL.new },
  { id: 'progress', label: STATUS_LABEL.progress },
  { id: 'waiting', label: STATUS_LABEL.waiting },
  { id: 'resolved', label: STATUS_LABEL.resolved },
];

/** Five counters; clicking one filters the list to that status. */
export function StatusSummary({ board }: { board: TicketBoard }) {
  return (
    <div className="org-summary">
      {CARDS.map((c) => (
        <button key={c.id} type="button" aria-pressed={board.status === c.id} className={board.status === c.id ? 'on' : ''} onClick={() => board.setStatus(c.id)}>
          <span className="label">{c.label}</span>
          <span className="count">{board.count(c.id)}</span>
        </button>
      ))}
    </div>
  );
}
