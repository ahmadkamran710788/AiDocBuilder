'use client';

import { useMemo } from 'react';
import type { Org } from '@/lib/orgs';
import type { Ticket } from '@/lib/tickets';
import { exportCsv } from './exportCsv';
import { StatusSummary } from './StatusSummary';
import { TicketDetail } from './TicketDetail';
import { TicketFilters } from './TicketFilters';
import { TicketList } from './TicketList';
import { useTickets } from './useTickets';

/** Staff view: the same board over every organisation, with reply and status controls. */
export function StaffBoard({ orgs, tickets }: { orgs: Org[]; tickets: Ticket[] }) {
  const board = useTickets({ mode: 'staff', initial: tickets });
  const orgNames = useMemo(() => new Map(orgs.map((o) => [o.id, o.name])), [orgs]);
  const requesters = [...new Set(board.tickets.filter((t) => board.org === 'all' || t.orgId === board.org).map((t) => t.requester))];
  return (
    <>
      <section className="org-top">
        <div className="org-head">
          <div className="who">
            <div>
              <p className="eyebrow">Support</p>
              <h1>Tickets</h1>
              <p className="facts">
                Requests from all {orgs.length} organization{orgs.length === 1 ? '' : 's'}. Reply, set the status and assign them here.
              </p>
            </div>
          </div>
          <div className="actions">
            <button type="button" className="org-btn" onClick={() => exportCsv(board.shown, 'tickets.csv')}>
              Export CSV
            </button>
          </div>
        </div>
        <StatusSummary board={board} />
        <TicketFilters board={board} requesters={requesters} orgs={orgs} />
      </section>
      <div className="org-main">
        <TicketList board={board} orgNames={orgNames} />
        <TicketDetail board={board} orgName={board.selected ? (orgNames.get(board.selected.orgId) ?? board.selected.orgId) : ''} />
      </div>
    </>
  );
}
