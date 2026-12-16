/** The public header menu, kept as text in the site settings (safe to import in the browser). */

export type MenuLink = { label: string; href: string; external: boolean };
export type MenuItem = MenuLink & { children: MenuLink[] };

/** One entry per line; a line starting with "-" is an option in the dropdown of the entry above. An address after "|" is optional. */
export const DEFAULT_HEADER_MENU = `Knowledge Base | /
- Internal KB
ICap
- Overview
- Feature Documentation
- Agents Documentation
Technical Documentation
- Agent Update
Agentic Flow
- Agent Update
API
- API Links
- Swagger
- API Documentation
Jira Conclusions`;

/**
 * Where an entry leads: its own address when one is given; otherwise the documentation
 * with the same title; otherwise the knowledge base searched for that name.
 */
function link(text: string, parent: string, docs: { id: string; title: string }[]): MenuLink | null {
  const [rawLabel, rawHref = ''] = text.split('|').map((part) => part.trim());
  const label = rawLabel.slice(0, 60);
  if (!label) return null;
  const given = /^(https?:\/\/|\/)[^\s]*$/i.test(rawHref) ? rawHref : '';
  const doc = docs.find((d) => d.title.toLowerCase() === label.toLowerCase());
  const href = given || (doc ? `/${doc.id}` : `/?q=${encodeURIComponent(parent ? `${parent} ${label}` : label)}#library`);
  return { label, href, external: /^https?:/i.test(href) };
}

export function parseMenu(text: string, docs: { id: string; title: string }[] = []): MenuItem[] {
  const items: MenuItem[] = [];
  for (const line of text.replace(/\r/g, '').split('\n')) {
    const child = /^\s*[-–•]\s*(.+)$/.exec(line);
    const last = items[items.length - 1];
    if (child && last) {
      const made = link(child[1], last.label, docs);
      if (made && last.children.length < 12) last.children.push(made);
    } else if (!child && line.trim() && items.length < 8) {
      const made = link(line, '', docs);
      if (made) items.push({ ...made, children: [] });
    }
  }
  return items;
}
