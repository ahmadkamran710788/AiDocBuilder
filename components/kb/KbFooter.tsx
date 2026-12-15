import Link from 'next/link';
import type { SiteSettings } from '@/lib/content';

/** Footer links are set under Site settings, one per line as "Label | https://address". */
function parseLinks(text: string): { label: string; href: string }[] {
  return text
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([label, href]) => label && /^https?:\/\//i.test(href ?? ''))
    .map(([label, href]) => ({ label, href }));
}

export function KbFooter({ settings }: { settings: SiteSettings }) {
  const links = parseLinks(settings.footerLinks);
  if (settings.siteLinkUrl) links.unshift({ label: settings.siteLinkLabel, href: settings.siteLinkUrl });
  return (
    <footer className="kb-footer" id="footer">
      <div className="kb-footer-in">
        <nav aria-label="Footer">
          {links.map((l) => (
            <a key={l.label + l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
          <Link href="/share">Share links</Link>
          <Link href="/admin">Staff sign-in</Link>
        </nav>
        <span>
          © {new Date().getFullYear()} Aidocbuilder · {settings.productVersion}
        </span>
      </div>
    </footer>
  );
}
