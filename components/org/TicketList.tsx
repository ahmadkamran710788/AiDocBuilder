'use client';

import { TicketRow } from './TicketRow';
import type { TicketBoard } from './useTickets';

type Props = { board: TicketBoard; orgNames?: Map<string, string> };

export function TicketList({ board, orgNames }: Props) {
  return (
    <section aria-label={orgNames ? 'Tickets of all organizations' : 'All organization tickets'} className="org-list">
      <div className="bar">
        <h2>
          All requests <span>({board.shown.length})</span>
        </h2>
        <span className="hint">Sorted by last update</span>
      </div>
      <ul>
        {board.shown.map((t) => (
          <TicketRow key={t.id} ticket={t} selected={t.id === board.selectedId} showNotes={board.expandAll} orgName={orgNames?.get(t.orgId)} onPick={() => board.pick(t.id)} />
        ))}
      </ul>
      {board.shown.length === 0 && <p className="none">{board.tickets.length ? 'No tickets match these filters.' : 'No requests yet.'}</p>}
    </section>
  );
}
