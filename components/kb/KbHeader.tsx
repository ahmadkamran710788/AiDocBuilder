import Link from 'next/link';
import type { User } from '@/lib/auth';
import type { Doc } from '@/lib/content';
import { MenuButton } from '../layout/MenuButton';
import { SearchBox } from '../search/SearchBox';
import { HeaderMenu } from './HeaderMenu';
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
          {/* On knowledge base pages the name is the first entry of the menu, with its dropdown. */}
          {help && (
            <>
              <span className="rule" aria-hidden="true" />
              <span className="name">Help Center</span>
            </>
          )}
        </Link>
        {help ? (
          <nav aria-label="Help sections" className="kb-nav">
            {HELP_NAV.map((item) => (
              <Link key={item.label} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href="/organization" className={current === 'org' ? 'on underline' : ''} aria-current={current === 'org' ? 'page' : undefined}>
              Your organization
            </Link>
          </nav>
        ) : (
          <HeaderMenu />
        )}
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
