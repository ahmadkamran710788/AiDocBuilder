import type { TicketStatus } from '@/lib/db';
import { STATUS_LABEL } from './format';

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className={`org-badge ${status}`}>{STATUS_LABEL[status]}</span>;
}
