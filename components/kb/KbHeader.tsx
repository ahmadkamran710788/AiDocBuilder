import Link from 'next/link';
import type { User } from '@/lib/auth';
import type { Doc } from '@/lib/content';
import { MenuButton } from '../layout/MenuButton';
import { SearchBox } from '../search/SearchBox';
import { initials } from './initials';

type Props = {
  /** 'kb' = Knowledge Base pages, 'help' = the organisation (tickets) pages. */
  variant?: 'kb' | 'help';
  /** Which nav entry is the current page. */
  current?: 'kb' | 'org';
  user: User | null;
  /** Show the compact search box (inner pages; the home page has its own large search). */
  search?: { docs: Doc[]; doc?: string };
  /** Show the button that opens the sidebar on small screens. */
  menu?: boolean;
  /** Match the width of the reading layout (sidebar pages). */
  wide?: boolean;
};

const KB_NAV = [
  { href: '/#library', label: 'Knowledge base' },
  { href: '/?format=video#library', label: 'Video tutorials' },
  { href: '/#topics', label: 'Documentation by topic' },
  { href: '/#topics', label: 'API reference' },
];
const HELP_NAV = [
  { href: '/', label: 'Help home' },
  { href: '/#topics', label: 'Documentation' },
  { href: '/organization?mine=1', label: 'My tickets' },
];

/** The navy top bar from the design: logo, section links, and who is signed in. */
export function KbHeader({ variant = 'kb', current, user, search, menu, wide }: Props) {
  const help = variant === 'help';
  const home = user?.role === 'customer' ? '/organization' : '/admin';
  return (
    <header className={`kb-header${help ? ' wide' : ''}${wide ? ' reading' : ''}`}>
      <div className="kb-header-in">
        {menu && <MenuButton />}
        <Link href="/" className="kb-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/aidocbuilder-logo.png" alt="AIDocBuilder" />
          <span className="rule" aria-hidden="true" />
          <span className="name">{help ? 'Help Center' : 'Knowledge Base'}</span>
        </Link>
        <nav aria-label={help ? 'Help sections' : 'Knowledge base sections'} className="kb-nav">
          {(help ? HELP_NAV : KB_NAV).map((item, i) => (
            <Link key={item.label} href={item.href} className={!help && i === 0 && current === 'kb' ? 'on' : ''}>
              {item.label}
            </Link>
          ))}
          {(help || user?.role === 'customer') && (
            <Link href="/organization" className={current === 'org' ? 'on underline' : ''} aria-current={current === 'org' ? 'page' : undefined}>
              Your organization
            </Link>
          )}
        </nav>
        <div className="kb-user">
          {search && <SearchBox docs={search.docs} currentDoc={search.doc} />}
          {help && (
            <Link href="/organization?new=1" className="kb-cta">
              Submit a ticket
            </Link>
          )}
          {user ? (
            <Link href={home} className="kb-avatar" aria-label={`Signed in as ${user.name}`} title={`Signed in as ${user.name}`}>
              {initials(user.name)}
            </Link>
          ) : (
            <Link href="/login" className="kb-signin">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
