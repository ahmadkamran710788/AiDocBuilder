import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Article } from '@/components/docs/Article';
import { KbFooter } from '@/components/kb/KbFooter';
import { KbHeader } from '@/components/kb/KbHeader';
import { PdfViewer } from '@/components/kb/PdfViewer';
import { FORMAT_LABEL } from '@/components/kb/types';
import { VideoPlayer } from '@/components/kb/VideoPlayer';
import { CopyButton } from '@/components/ui/CopyButton';
import { getUser, isStaff } from '@/lib/auth';
import { getDoc, getSettings, listPublicDocs } from '@/lib/content';
import { renderHtml, renderMarkdown } from '@/lib/render';
import { getResource } from '@/lib/resources';

export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getResource((await params).id, true);
  return item ? { title: item.title, description: item.description, alternates: { canonical: `/library/${item.id}` } } : {};
}

/**
 * One library item on its own page: the video player, the PDF, or the text.
 * The address is stable, and can point inside the item: ?t=<seconds> for a
 * video, #page=<n> for a PDF, #<heading> for text.
 */
export default async function LibraryItem({ params }: Props) {
  const { id } = await params;
  const user = await getUser();
  // Staff can open drafts to check them; everyone else sees published items only.
  const item = await getResource(id, !isStaff(user));
  if (!item) notFound();
  if (item.format === 'link' || item.format === 'chat') redirect(item.url);
  const [settings, docs, topic] = await Promise.all([getSettings(), listPublicDocs(), item.topic ? getDoc(item.topic) : null]);
  const text = item.format === 'md' ? renderMarkdown(item.body) : item.format === 'blog' ? renderHtml(item.body) : null;

  return (
    <div className="kb">
      <KbHeader user={user} search={{ docs }} />
      <main className="kb-main">
        <article className={`page kb-item ${item.format}`}>
          <p className="crumb">
            <Link href="/">Knowledge base</Link> › {topic ? <Link href={`/?topic=${topic.id}#library`}>{topic.title}</Link> : 'Library'} › {item.title}
          </p>
          <p className="eyebrow">
            {FORMAT_LABEL[item.format]}
            {item.status === 'draft' ? ' · Draft, visible to staff only' : ''}
          </p>
          <h1>{item.title}</h1>
          {item.description && <p className="lead">{item.description}</p>}
          <div className="page-actions">
            <CopyButton path={`/library/${item.id}`} label={item.title}>
              Copy link
            </CopyButton>
          </div>
          {item.format === 'video' && (
            <Suspense>
              <VideoPlayer url={item.url} uploaded={item.source === 'upload'} title={item.title} />
            </Suspense>
          )}
          {item.format === 'pdf' && <PdfViewer url={item.url} title={item.title} />}
          {text && <Article html={text.html} />}
        </article>
      </main>
      <KbFooter settings={settings} />
    </div>
  );
}
