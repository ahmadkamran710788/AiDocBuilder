'use client';

import { PRIORITIES } from '@/lib/ticket-options';
import type { TicketBoard } from './useTickets';

type Props = { board: TicketBoard; requesters: string[]; orgs?: { id: string; name: string }[] };

/** Search, requester (or organisation for staff), priority, and "Show notes inline". */
export function TicketFilters({ board, requesters, orgs }: Props) {
  return (
    <div className="org-filters">
      <label htmlFor="org-q" className="sr-only">
        Search tickets and notes
      </label>
      <input id="org-q" type="search" value={board.query} onChange={(e) => board.setQuery(e.target.value)} placeholder="Search tickets, IDs and notes…" />
      {orgs && (
        <label>
          Organization
          <select value={board.org} onChange={(e) => board.setOrg(e.target.value)}>
            <option value="all">All</option>
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Requester
        <select value={board.requester} onChange={(e) => board.setRequester(e.target.value)}>
          <option value="all">Everyone</option>
          {requesters.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select value={board.priority} onChange={(e) => board.setPriority(e.target.value)}>
          <option value="all">Any</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <label className="check">
        <input type="checkbox" checked={board.expandAll} onChange={(e) => board.setExpandAll(e.target.checked)} />
        Show notes inline
      </label>
    </div>
  );
}
