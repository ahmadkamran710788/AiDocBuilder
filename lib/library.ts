import type { KbItem, KbTopic } from '@/components/kb/types';
import { listAllLivePages, listDocs } from './content';
import { excerpt, renderContent } from './render';
import { clock, listResources, type Resource } from './resources';

const minutes = (words: number) => Math.max(1, Math.round(words / 200));
const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

function resourceMeta(r: Resource): Pick<KbItem, 'metaLine' | 'badge'> {
  switch (r.format) {
    case 'video':
      return r.duration ? { metaLine: `Video · ${Math.max(1, Math.round(r.duration / 60))} min`, badge: clock(r.duration) } : { metaLine: 'Video' };
    case 'pdf':
      return { metaLine: r.pages ? `PDF · ${r.pages} page${r.pages === 1 ? '' : 's'}` : 'PDF' };
    case 'blog':
      return { metaLine: `Article · ${minutes(wordCount(renderContent({ body: r.body, format: 'html' }).text))} min read` };
    case 'md':
      return { metaLine: 'Markdown' };
    case 'chat':
      return { metaLine: 'Assistant' };
    default:
      return { metaLine: 'External link' };
  }
}

/** Everything the Knowledge Base home shows: published guides and library items, and the topics that have any. */
export async function loadLibrary(): Promise<{ items: KbItem[]; topics: KbTopic[] }> {
  const [docs, pagesByDoc, resources] = await Promise.all([listDocs(), listAllLivePages(), listResources(true)]);
  const name = new Map(docs.map((d) => [d.id, d.title]));
  const items: KbItem[] = [];

  for (const r of resources) {
    // Links and chats open their address; everything else has a page on this site.
    const onSite = r.format !== 'link' && r.format !== 'chat';
    items.push({
      id: r.id,
      format: r.format,
      topic: r.topic,
      topicName: name.get(r.topic) ?? '',
      title: r.title,
      description: r.description,
      ...resourceMeta(r),
      href: onSite ? `/library/${r.id}` : r.url,
      external: !onSite,
    });
  }
  for (const d of docs) {
    for (const p of pagesByDoc.get(d.id) ?? []) {
      const text = renderContent(p).text;
      items.push({
        id: `${d.id}/${p.slug}`,
        format: 'guide',
        topic: d.id,
        topicName: d.title,
        title: p.title,
        description: p.description || excerpt(text, 110),
        metaLine: `Guide · ${minutes(wordCount(text))} min read`,
        href: `/${d.id}/${p.slug}`,
        external: false,
      });
    }
  }

  const used = new Set(items.map((i) => i.topic));
  const topics = docs.filter((d) => used.has(d.id)).map((d) => ({ id: d.id, name: d.title, description: d.description }));
  return { items, topics };
}
