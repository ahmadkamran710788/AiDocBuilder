'use client';

import { useMemo, useState } from 'react';
import type { TicketStatus } from '@/lib/db';
import type { Ticket } from '@/lib/tickets';
import { api, errorMessage, postJson } from '../editor/api';
import { toast } from '../ui/Toaster';

export type BoardMode = 'customer' | 'staff';
export type StatusFilter = 'all' | TicketStatus;
export type NewTicket = { title: string; description: string; area: string; priority: string; jobId: string };

type Options = { mode: BoardMode; initial: Ticket[]; initialRequester?: string };

/** State, filters and server calls of a ticket board (the customer's organisation page, or the staff view). */
export function useTickets({ mode, initial, initialRequester = 'all' }: Options) {
  const [tickets, setTickets] = useState(initial);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [requester, setRequester] = useState(initialRequester);
  const [org, setOrg] = useState('all');
  const [priority, setPriority] = useState('all');
  const [expandAll, setExpandAll] = useState(false);
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  const q = query.trim().toLowerCase();
  /** After the search and dropdown filters, before the status cards. */
  const base = useMemo(
    () =>
      tickets.filter(
        (t) =>
          (requester === 'all' || t.requester === requester) &&
          (org === 'all' || t.orgId === org) &&
          (priority === 'all' || t.priority === priority) &&
          (!q || `${t.key} ${t.title} ${t.area} ${t.notes.map((n) => n.text).join(' ')}`.toLowerCase().includes(q)),
      ),
    [tickets, requester, org, priority, q],
  );
  const shown = useMemo(() => base.filter((t) => status === 'all' || t.status === status), [base, status]);
  const count = (s: StatusFilter) => (s === 'all' ? base.length : base.filter((t) => t.status === s).length);

  const selectedId = picked !== undefined ? picked : shown[0]?.id;
  const selected = tickets.find((t) => t.id === selectedId) ?? null;

  const replace = (t: Ticket) => setTickets((list) => [t, ...list.filter((x) => x.id !== t.id)]);

  /** Runs a server call; on failure shows why and reports false. */
  const run = async (fn: () => Promise<void>): Promise<boolean> => {
    setBusy(true);
    try {
      await fn();
      return true;
    } catch (e) {
      toast(errorMessage(e, 'Something went wrong.'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  /** Adds a comment (customer) or a support reply (staff) to the selected ticket. */
  const addNote = (text: string) =>
    run(async () => {
      if (!selected) return;
      const { ticket } =
        mode === 'staff'
          ? await postJson<{ ticket: Ticket }>('/api/admin/tickets', { id: selected.id, text })
          : await postJson<{ ticket: Ticket }>(`/api/tickets/${selected.id}/notes`, { text });
      replace(ticket);
      setPicked(ticket.id);
    });

  const submit = (input: NewTicket) =>
    run(async () => {
      const { ticket } = await postJson<{ ticket: Ticket }>('/api/tickets', input);
      replace(ticket);
      setPicked(ticket.id);
      setStatus('all');
      toast(`Request ${ticket.key} was sent to support.`);
    });

  /** Staff only: change status, priority or assignee of the selected ticket. */
  const update = (changes: { status?: TicketStatus; priority?: string; assignee?: string }) =>
    run(async () => {
      if (!selected) return;
      const { ticket } = await api<{ ticket: Ticket }>('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selected.id, ...changes }),
      });
      setTickets((list) => list.map((x) => (x.id === ticket.id ? ticket : x)));
    });

  return {
    mode, tickets, base, shown, count, selected, selectedId, busy,
    status, setStatus, query, setQuery, requester, setRequester, org, setOrg, priority, setPriority, expandAll, setExpandAll,
    pick: setPicked, addNote, submit, update,
  };
}

export type TicketBoard = ReturnType<typeof useTickets>;
