'use client';

import { useEffect, useState } from 'react';
import type { TicketStatus } from '@/lib/db';
import { PRIORITIES, STATUSES } from '@/lib/ticket-options';
import type { Ticket } from '@/lib/tickets';
import { STATUS_LABEL } from './format';
import type { TicketBoard } from './useTickets';

/** Staff only: set a ticket's status, priority and assignee. */
export function StaffControls({ board, ticket }: { board: TicketBoard; ticket: Ticket }) {
  const [assignee, setAssignee] = useState(ticket.assignee);
  useEffect(() => setAssignee(ticket.assignee), [ticket.id, ticket.assignee]);
  return (
    <div className="org-staff">
      <label>
        Status
        <select value={ticket.status} disabled={board.busy} onChange={(e) => board.update({ status: e.target.value as TicketStatus })}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Priority
        <select value={ticket.priority} disabled={board.busy} onChange={(e) => board.update({ priority: e.target.value })}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <label>
        Assignee
        <input value={assignee} maxLength={60} placeholder="Unassigned" onChange={(e) => setAssignee(e.target.value)} onBlur={() => assignee.trim() !== ticket.assignee && board.update({ assignee })} />
      </label>
    </div>
  );
}
