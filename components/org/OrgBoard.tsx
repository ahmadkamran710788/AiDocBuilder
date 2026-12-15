'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Org } from '@/lib/orgs';
import type { Ticket } from '@/lib/tickets';
import { Modal } from '../ui/Modal';
import { exportCsv } from './exportCsv';
import { MembersModal } from './MembersModal';
import { OrgHeader } from './OrgHeader';
import { StatusSummary } from './StatusSummary';
import { SubmitTicketModal } from './SubmitTicketModal';
import { TicketDetail } from './TicketDetail';
import { TicketFilters } from './TicketFilters';
import { TicketList } from './TicketList';
import { useTickets } from './useTickets';

type Props = { org: Org; members: { id: string; name: string; email: string }[]; tickets: Ticket[]; me: string };

/** "Your organization": every request of the signed-in member's organisation. */
export function OrgBoard({ org, members, tickets, me }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const board = useTickets({ mode: 'customer', initial: tickets, initialRequester: params.get('mine') ? me : 'all' });
  const [modal, setModal] = useState<'new' | 'members' | null>(null);

  // "Submit a ticket" in the header links to ?new=1, "My tickets" to ?mine=1.
  const wantsNew = params.get('new') === '1';
  const wantsMine = params.get('mine') === '1';
  const { setRequester } = board;
  useEffect(() => {
    if (wantsNew) {
      setModal('new');
      router.replace('/organization', { scroll: false });
    }
  }, [wantsNew, router]);
  useEffect(() => {
    if (wantsMine) setRequester(me);
  }, [wantsMine, me, setRequester]);

  const signOut = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/');
  };
  // Requesters: current members, plus anyone who filed a ticket earlier.
  const requesters = [...new Set([...members.map((m) => m.name), ...board.tickets.map((t) => t.requester)])];

  return (
    <>
      <section className="org-top">
        <OrgHeader org={org} onExport={() => exportCsv(board.shown, `${org.id}-requests.csv`)} onMembers={() => setModal('members')} onSignOut={signOut} />
        <StatusSummary board={board} />
        <TicketFilters board={board} requesters={requesters} />
      </section>
      <div className="org-main">
        <TicketList board={board} />
        <TicketDetail board={board} orgName={org.name} />
      </div>
      {modal && (
        <Modal onClose={() => !board.busy && setModal(null)}>
          {modal === 'new' && <SubmitTicketModal busy={board.busy} onClose={() => setModal(null)} onSubmit={board.submit} />}
          {modal === 'members' && <MembersModal orgName={org.name} members={members} onClose={() => setModal(null)} />}
        </Modal>
      )}
    </>
  );
}
