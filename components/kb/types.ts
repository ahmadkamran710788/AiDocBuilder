export type KbFormat = 'guide' | 'video' | 'chat' | 'blog' | 'pdf' | 'md' | 'link';

/** One card in the library, whatever it is. */
export type KbItem = {
  id: string;
  format: KbFormat;
  /** Documentation id the item is filed under ('' = none). */
  topic: string;
  topicName: string;
  title: string;
  description: string;
  /** Line under the text, e.g. "Video · 4 min". */
  metaLine: string;
  /** Badge on a video thumbnail, e.g. "4:52". */
  badge?: string;
  href: string;
  /** True when the link leaves this site. */
  external: boolean;
};

export type KbTopic = { id: string; name: string; description: string };

export const FORMAT_LABEL: Record<KbFormat, string> = { guide: 'Guide', video: 'Video', chat: 'Chat', blog: 'Blog', pdf: 'PDF', md: 'Markdown', link: 'Link' };
export const FORMAT_CTA: Record<KbFormat, string> = { guide: 'Read', video: 'Watch', chat: 'Open chat', blog: 'Read', pdf: 'Open', md: 'View', link: 'Open' };
/** Tabs above the library, in order. */
export const FORMAT_TABS: { id: 'all' | KbFormat; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'guide', label: 'Guides' },
  { id: 'video', label: 'Video' },
  { id: 'chat', label: 'Chat' },
  { id: 'blog', label: 'Blog' },
  { id: 'pdf', label: 'PDF' },
  { id: 'md', label: 'Markdown' },
  { id: 'link', label: 'Links' },
];
