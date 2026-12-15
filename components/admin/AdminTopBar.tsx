'use client';

import Link from 'next/link';
import type { User } from '@/lib/auth';
import { Logo } from '../layout/Logo';
import { ThemeToggle } from '../layout/ThemeToggle';

export type AdminSection = 'pages' | 'library' | 'tickets' | 'organizations';

type Props = {
  user: User;
  active: AdminSection;
  /** True when leaving would lose unsaved work; sign-out then asks first. */
  dirty?: boolean;
  /** Pages screen only: open the Users and Site settings dialogs. */
  onUsers?: () => void;
  onSettings?: () => void;
};

const SECTIONS: { id: AdminSection; href: string; label: string; reviewerOnly?: boolean }[] = [
  { id: 'pages', href: '/admin', label: 'Pages' },
  { id: 'library', href: '/admin/library', label: 'Library' },
  { id: 'tickets', href: '/admin/tickets', label: 'Tickets' },
  { id: 'organizations', href: '/admin/organizations', label: 'Organizations', reviewerOnly: true },
];

/** Top bar of every admin screen: sections, who is signed in, sign-out. */
export function AdminTopBar({ user, active, dirty, onUsers, onSettings }: Props) {
  const isReviewer = user.role === 'reviewer';
  const signOut = async () => {
    if (dirty && !window.confirm('You have unsaved changes. Sign out anyway?')) return;
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    window.location.assign('/admin/login');
  };
  return (
    <header className="topbar">
      <div className="topbar-in ed-topbar">
        <Logo tag="Admin" />
        <nav className="admin-nav" aria-label="Admin sections">
          {SECTIONS.filter((s) => isReviewer || !s.reviewerOnly).map((s) => (
            <Link key={s.id} href={s.href} className={s.id === active ? 'on' : ''} aria-current={s.id === active ? 'page' : undefined}>
              {s.label}
            </Link>
          ))}
        </nav>
        <span className="spacer" />
        <Link className="top-link" href="/" target="_blank">
          View site ↗
        </Link>
        {isReviewer && onUsers && (
          <button className="top-link as-btn" type="button" onClick={onUsers}>
            Users
          </button>
        )}
        {isReviewer && onSettings && (
          <button className="top-link as-btn" type="button" onClick={onSettings}>
            Site settings
          </button>
        )}
        <span className="user-chip" title={`${user.email} · ${isReviewer ? 'Reviewers can approve and publish' : 'Writers can edit and submit for review'}`}>
          <b>{user.name}</b>
          <i>{isReviewer ? 'Reviewer' : 'Writer'}</i>
        </span>
        <button className="top-link as-btn" type="button" onClick={signOut}>
          Sign out
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}
