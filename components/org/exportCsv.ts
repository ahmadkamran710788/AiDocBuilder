import type { Ticket } from '@/lib/tickets';
import { STATUS_LABEL } from './format';

const cell = (v: string | number) => {
  // Quote every value; a leading = + - @ is neutralised so spreadsheets do not run it as a formula.
  const s = String(v).replace(/"/g, '""');
  return `"${/^[=+\-@]/.test(s) ? `'${s}` : s}"`;
};

/** Downloads the given tickets as a CSV file (the list as currently filtered). */
export function exportCsv(tickets: Ticket[], fileName: string) {
  const head = ['ID', 'Title', 'Status', 'Priority', 'Request type', 'Requester', 'Assignee', 'Job ID', 'Opened', 'Updated', 'Comments'];
  const rows = tickets.map((t) => [t.key, t.title, STATUS_LABEL[t.status], t.priority, t.area, t.requester, t.assignee, t.jobId, t.opened, t.updated, t.notes.length]);
  const csv = [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
