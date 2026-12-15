import type { ResourceFormat } from '@/lib/db';

export const FORMAT_NAME: Record<ResourceFormat, string> = { video: 'Video', pdf: 'PDF', md: 'Markdown file', blog: 'Blog article', link: 'Link', chat: 'Chat' };
export const FORMAT_HELP: Record<ResourceFormat, string> = {
  video: 'Upload a video file, or paste a YouTube or Vimeo address.',
  pdf: 'Upload a PDF. Readers can open it on the site or download it.',
  md: 'Upload a .md file or paste its text. It is shown as a formatted page.',
  blog: 'Write an article here, with pictures and tables.',
  link: 'A card that opens another website.',
  chat: 'A card that opens an assistant or a saved answer at another address.',
};
export const FORMAT_ORDER: ResourceFormat[] = ['video', 'pdf', 'md', 'blog', 'link', 'chat'];

export function fileSize(bytes: number): string {
  if (!bytes) return '';
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
