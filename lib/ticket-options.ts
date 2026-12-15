import type { TicketStatus } from './db';

/* Choices for a ticket. Kept apart from lib/tickets.ts so browser code can import them without the database code. */

export const AREAS = ['Report an extraction issue', 'API or integration problem', 'Request a feature', 'Security or access request', 'Billing or account', 'Other'] as const;
export const PRIORITIES = ['Urgent', 'High', 'Normal', 'Low'] as const;
export const STATUSES: TicketStatus[] = ['new', 'progress', 'waiting', 'resolved'];
export type Priority = (typeof PRIORITIES)[number];
