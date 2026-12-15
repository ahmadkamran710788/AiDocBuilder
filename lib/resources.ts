import { isOwnLibraryFile } from './cloudinary';
import { ContentError, getDoc, slugify } from './content';
import { collections, type ResourceDoc, type ResourceFormat } from './db';

/* Library items shown on the Knowledge Base home: videos, PDFs, Markdown files, blog articles, links, chats. */

export const FORMATS: ResourceFormat[] = ['video', 'chat', 'blog', 'pdf', 'md', 'link'];

export type Resource = {
  id: string;
  format: ResourceFormat;
  topic: string;
  title: string;
  description: string;
  source: 'upload' | 'link' | 'text';
  url: string;
  /** Cloudinary id of an uploaded file. */
  publicId: string;
  bytes: number;
  duration: number;
  pages: number;
  body: string;
  status: 'draft' | 'published';
  updated: string;
};

const toResource = ({ _id, updatedAt, order: _o, createdAt: _c, createdBy: _b, ...r }: ResourceDoc): Resource => ({
  id: _id,
  ...r,
  updated: new Date(updatedAt).toISOString(),
});

export async function listResources(onlyPublished: boolean): Promise<Resource[]> {
  const { resources } = await collections();
  const rows = await resources.find(onlyPublished ? { status: 'published' } : {}).sort({ order: 1, createdAt: -1 }).toArray();
  return rows.map(toResource);
}

export async function getResource(id: string, onlyPublished: boolean): Promise<Resource | null> {
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(id)) return null;
  const { resources } = await collections();
  const row = await resources.findOne(onlyPublished ? { _id: id, status: 'published' } : { _id: id });
  return row ? toResource(row) : null;
}

export type ResourceInput = {
  id?: string;
  format?: unknown;
  topic?: unknown;
  title?: unknown;
  description?: unknown;
  source?: unknown;
  url?: unknown;
  publicId?: unknown;
  bytes?: unknown;
  duration?: unknown;
  pages?: unknown;
  body?: unknown;
  status?: unknown;
};

const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const isWebAddress = (url: string) => /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(url);

/**
 * Cloudinary accounts refuse to hand out PDF files until an account setting is
 * switched on. Catch that when the item is saved, with instructions, instead of
 * leaving a card on the site that opens an empty page.
 */
async function assertPdfIsDelivered(url: string) {
  let status = 0;
  try {
    status = (await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) })).status;
  } catch {
    return; // could not check (network): do not block the save on that
  }
  if (status === 401 || status === 403) {
    throw new ContentError(
      'The PDF was uploaded, but your Cloudinary account is blocking PDF delivery, so readers could not open it. ' +
        'In the Cloudinary console open Settings → Security, tick “Allow delivery of PDF and ZIP files”, save, then press Save here again.',
      409,
    );
  }
}

/** Checks an item and works out what is stored for its format. */
async function validate(input: ResourceInput) {
  const format = FORMATS.find((f) => f === input.format);
  if (!format) throw new ContentError('Choose what kind of item this is.');
  const title = str(input.title, 140);
  if (!title) throw new ContentError('Give the item a title.');
  const topic = str(input.topic, 64);
  if (topic && !(await getDoc(topic))) throw new ContentError('That topic does not exist.');

  const url = str(input.url, 600);
  const body = String(input.body ?? '').replace(/\r/g, '');
  let source: ResourceDoc['source'];

  if (format === 'md' || format === 'blog') {
    if (!body.trim()) throw new ContentError(format === 'md' ? 'Upload a Markdown file or paste its text.' : 'Write the article first.');
    if (body.length > 1_000_000) throw new ContentError('This text is too long to save.', 413);
    source = 'text';
  } else if (input.source === 'upload' && (format === 'video' || format === 'pdf')) {
    // The file was sent to Cloudinary by the browser; accept only an address in our own account.
    if (!isOwnLibraryFile(url)) throw new ContentError('The uploaded file could not be verified. Upload it again.');
    if (format === 'pdf' && input.status !== 'draft') await assertPdfIsDelivered(url);
    source = 'upload';
  } else {
    if (format === 'pdf') throw new ContentError('Upload the PDF file.');
    if (!isWebAddress(url)) throw new ContentError('Enter a full address starting with https://');
    source = 'link';
  }

  return {
    format,
    topic,
    title,
    description: str(input.description, 300),
    source,
    url: source === 'text' ? '' : url,
    publicId: source === 'upload' ? str(input.publicId, 300) : '',
    bytes: source === 'upload' ? num(input.bytes) : 0,
    duration: format === 'video' ? num(input.duration) : 0,
    pages: format === 'pdf' ? num(input.pages) : 0,
    body: source === 'text' ? body : '',
    status: input.status === 'draft' ? ('draft' as const) : ('published' as const),
  };
}

/** Creates an item, or updates the one named by `input.id`. Its address (/library/<id>) never changes. */
export async function saveResource(input: ResourceInput, who: string): Promise<Resource> {
  const data = await validate(input);
  const { resources } = await collections();
  const now = new Date();
  if (input.id) {
    const updated = await resources.findOneAndUpdate({ _id: String(input.id) }, { $set: { ...data, updatedAt: now } }, { returnDocument: 'after' });
    if (!updated) throw new ContentError('That item no longer exists.', 404);
    return toResource(updated);
  }
  const base = slugify(data.title);
  for (let n = 1; n < 200; n++) {
    const doc: ResourceDoc = { _id: n === 1 ? base : `${base}-${n}`, ...data, order: 0, createdAt: now, updatedAt: now, createdBy: who };
    try {
      await resources.insertOne(doc);
      return toResource(doc);
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e; // address taken: try the next
    }
  }
  throw new ContentError('Could not save this item. Change its title and try again.', 409);
}

export async function deleteResource(id: string): Promise<Resource> {
  const { resources } = await collections();
  const row = await resources.findOneAndDelete({ _id: String(id) });
  if (!row) throw new ContentError('That item no longer exists.', 404);
  return toResource(row);
}

/** "4:52" for a video length in seconds. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
