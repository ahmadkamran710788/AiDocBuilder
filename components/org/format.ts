import type { TicketStatus } from '@/lib/db';

export const STATUS_LABEL: Record<TicketStatus, string> = {
  new: 'Waiting for support',
  progress: 'In progress',
  waiting: 'Waiting for customer',
  resolved: 'Resolved',
};

const short = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** "20 min ago", "2 hours ago", "yesterday", "Nov 3". */
export function timeAgo(iso: string): string {
  const d = new Date(iso);
  const s = Math.max(0, Math.round((Date.now() - d.getTime()) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) {
    const h = Math.round(s / 3600);
    return `${h} hour${h === 1 ? '' : 's'} ago`;
  }
  if (s < 172800) return 'yesterday';
  return short(d);
}

/** "Nov 12, 2026". */
export const dateLong = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** "Nov 12, 9:41 AM". */
export const noteTime = (iso: string) => {
  const d = new Date(iso);
  return `${short(d)}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
};
