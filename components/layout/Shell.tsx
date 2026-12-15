import { getUser } from '@/lib/auth';
import { getSettings, listLivePages, listPublicDocs } from '@/lib/content';
import { KbFooter } from '../kb/KbFooter';
import { KbHeader } from '../kb/KbHeader';
import { Sidebar } from './Sidebar';

type Props = {
  /** Documentation being read: the sidebar then shows only its pages. */
  doc?: string;
  /** Active sidebar entry: a page slug, '' for the overview, 'share' for the link picker. */
  active?: string;
  /** Content of the right-hand "On this page" column. */
  toc?: React.ReactNode;
  children: React.ReactNode;
};

/** Reading layout in the Knowledge Base design: navy header, sidebar, reading column, table of contents, footer. */
export async function Shell({ doc, active, toc, children }: Props) {
  const [docs, settings, pages, user] = await Promise.all([listPublicDocs(), getSettings(), doc ? listLivePages(doc) : [], getUser()]);
  return (
    <div className="kb">
      <KbHeader user={user} search={{ docs, doc }} menu wide />
      <div className="shell">
        <Sidebar docs={docs} doc={doc} pages={pages} active={active} productVersion={settings.productVersion} />
        <main>{children}</main>
        <aside className="toc" aria-label="On this page">
          {toc}
        </aside>
      </div>
      <KbFooter settings={settings} />
    </div>
  );
}
