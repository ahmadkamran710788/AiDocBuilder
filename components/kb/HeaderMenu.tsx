import Link from 'next/link';
import { getSettings, listPublicDocs } from '@/lib/content';
import { parseMenu, type MenuLink } from '@/lib/menu';

function Entry({ item, className }: { item: MenuLink; className?: string }) {
  // A search link (/?q=…) reloads the home page so its filters start from the address.
  if (item.href.startsWith('/?'))
    return (
      <a href={item.href} className={className}>
        {item.label}
      </a>
    );
  return item.external ? (
    <a href={item.href} className={className} target="_blank" rel="noreferrer">
      {item.label}
    </a>
  ) : (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

/** The header menu of the public site, from Site settings. Entries with options open a dropdown on hover or keyboard focus. */
export async function HeaderMenu() {
  const [settings, docs] = await Promise.all([getSettings(), listPublicDocs()]);
  const items = parseMenu(settings.headerMenu, docs);
  return (
    <nav aria-label="Knowledge base sections" className="kb-nav">
      {items.map((item) =>
        item.children.length ? (
          <div key={item.label} className="kb-drop">
            <Link href={item.href} className="kb-drop-top" aria-haspopup="true">
              {item.label}
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Link>
            <div className="kb-drop-menu">
              {item.children.map((child) => (
                <Entry key={child.label} item={child} />
              ))}
            </div>
          </div>
        ) : (
          <Entry key={item.label} item={item} />
        ),
      )}
    </nav>
  );
}
