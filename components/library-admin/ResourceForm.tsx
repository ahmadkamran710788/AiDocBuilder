'use client';

import { useState } from 'react';
import type { Doc } from '@/lib/content';
import type { ResourceFormat } from '@/lib/db';
import type { Resource } from '@/lib/resources';
import { api, errorMessage, postJson } from '../editor/api';
import { RichEditor } from '../editor/rich/RichEditor';
import { toast } from '../ui/Toaster';
import { FileDropzone } from './FileDropzone';
import { FORMAT_HELP, FORMAT_NAME, FORMAT_ORDER, fileSize } from './labels';
import { useDirectUpload } from './useDirectUpload';

type Draft = {
  id?: string;
  format: ResourceFormat;
  title: string;
  description: string;
  topic: string;
  status: 'draft' | 'published';
  source: 'upload' | 'link' | 'text';
  url: string;
  publicId: string;
  bytes: number;
  duration: number;
  pages: number;
  body: string;
};

const blank = (format: ResourceFormat): Draft => ({
  format, title: '', description: '', topic: '', status: 'published',
  source: format === 'video' || format === 'pdf' ? 'upload' : format === 'md' || format === 'blog' ? 'text' : 'link',
  url: '', publicId: '', bytes: 0, duration: 0, pages: 0, body: '',
});

type Props = { item: Resource | null; docs: Doc[]; onSaved: (r: Resource) => void; onDeleted: () => void; onCancel: () => void };

/** Add or edit one library item. The fields change with the kind of item. */
export function ResourceForm({ item, docs, onSaved, onDeleted, onCancel }: Props) {
  const [form, setForm] = useState<Draft>(() => (item ? { ...item } : blank('video')));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [picturesUploading, setPicturesUploading] = useState(0);
  const { upload, progress, uploading } = useDirectUpload();
  const set = (patch: Partial<Draft>) => setForm((f) => ({ ...f, ...patch }));
  const isNew = !item;
  const f = form.format;

  const setFormat = (format: ResourceFormat) => setForm((cur) => ({ ...blank(format), title: cur.title, description: cur.description, topic: cur.topic, status: cur.status }));

  const sendFile = async (file: File, kind: 'video' | 'pdf') => {
    setError('');
    const okType = kind === 'pdf' ? file.type === 'application/pdf' || /\.pdf$/i.test(file.name) : file.type.startsWith('video/');
    if (!okType) return setError(kind === 'pdf' ? 'Choose a PDF file.' : 'Choose a video file (MP4, MOV or WebM).');
    try {
      const up = await upload(file, kind);
      set({ source: 'upload', url: up.url, publicId: up.publicId, bytes: up.bytes, duration: up.duration, pages: up.pages, title: form.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') });
    } catch (e) {
      setError(errorMessage(e, 'The upload failed.'));
    }
  };

  const readMarkdown = async (file: File) => {
    if (!/\.(md|markdown|txt)$/i.test(file.name)) return setError('Choose a Markdown file (.md).');
    if (file.size > 1024 * 1024) return setError('That file is larger than 1 MB.');
    const text = await file.text();
    const heading = text.match(/^# (.+)$/m)?.[1];
    set({ body: text, title: form.title || heading || file.name.replace(/\.[^.]+$/, '') });
    setError('');
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const { resource } = await postJson<{ resource: Resource }>('/api/admin/resources', form);
      toast(form.status === 'published' ? 'Saved. It is on the Knowledge Base now.' : 'Saved as a draft. Readers cannot see it yet.');
      onSaved(resource);
    } catch (e) {
      setError(errorMessage(e, 'The item could not be saved.'));
    }
    setSaving(false);
  };

  const remove = async () => {
    if (!item || !window.confirm(`Remove “${item.title}” from the library? Links to it will stop working.`)) return;
    try {
      await api('/api/admin/resources', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id }) });
      toast('Removed from the library.');
      onDeleted();
    } catch (e) {
      setError(errorMessage(e, 'The item could not be removed.'));
    }
  };

  const busy = saving || uploading || picturesUploading > 0;
  const hasFile = form.source === 'upload' && !!form.url;

  return (
    <div className="ed-main lib-form">
      <div className="ed-head">
        <div className="lib-form-head">
          <h2>{isNew ? 'Add to the library' : `Edit: ${item.title}`}</h2>
          {!isNew && f !== 'link' && f !== 'chat' && (
            <a className="btn ghost sm" href={`/library/${item.id}`} target="_blank" rel="noopener">
              View on site ↗
            </a>
          )}
        </div>

        {isNew && (
          <div className="field">
            <label>What are you adding?</label>
            <div className="chips kinds">
              {FORMAT_ORDER.map((k) => (
                <button key={k} type="button" className={f === k ? 'on' : ''} aria-pressed={f === k} onClick={() => setFormat(k)} disabled={uploading}>
                  {FORMAT_NAME[k]}
                </button>
              ))}
            </div>
            <p className="lib-help">{FORMAT_HELP[f]}</p>
          </div>
        )}

        {f === 'video' && (
          <div className="field">
            <div className="chips">
              <button type="button" className={form.source === 'upload' ? 'on' : ''} onClick={() => set({ source: 'upload', url: '' })} disabled={uploading}>
                Upload a file
              </button>
              <button type="button" className={form.source === 'link' ? 'on' : ''} onClick={() => set({ source: 'link', url: '', publicId: '', bytes: 0, duration: 0 })} disabled={uploading}>
                YouTube or Vimeo link
              </button>
            </div>
          </div>
        )}

        {(f === 'pdf' || (f === 'video' && form.source === 'upload')) && (
          <div className="field">
            {hasFile && !uploading && (
              <p className="lib-file">
                <b>File uploaded</b>
                {[fileSize(form.bytes), form.duration ? `${Math.floor(form.duration / 60)}:${String(Math.round(form.duration % 60)).padStart(2, '0')} long` : '', form.pages ? `${form.pages} page${form.pages === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ')}
              </p>
            )}
            <FileDropzone
              accept={f === 'pdf' ? '.pdf,application/pdf' : 'video/*'}
              title={hasFile ? 'Replace the file' : f === 'pdf' ? 'Choose a PDF' : 'Choose a video'}
              hint={f === 'pdf' ? 'or drop it here' : 'MP4, MOV or WebM, or drop it here'}
              progress={progress}
              onFile={(file) => sendFile(file, f === 'pdf' ? 'pdf' : 'video')}
            />
          </div>
        )}

        {(f === 'link' || f === 'chat' || (f === 'video' && form.source === 'link')) && (
          <div className="field">
            <label htmlFor="libUrl">Address</label>
            <input id="libUrl" className="input" type="url" value={form.url} onChange={(e) => set({ url: e.target.value })} placeholder={f === 'video' ? 'https://www.youtube.com/watch?v=…' : 'https://…'} />
          </div>
        )}

        <div className="field">
          <label htmlFor="libTitle">Title</label>
          <input id="libTitle" className="input" value={form.title} maxLength={140} onChange={(e) => set({ title: e.target.value })} placeholder="What readers see on the card" />
        </div>
        <div className="field">
          <label htmlFor="libDesc">
            Short description <span className="count">{form.description.length}/300</span>
          </label>
          <input id="libDesc" className="input" value={form.description} maxLength={300} onChange={(e) => set({ description: e.target.value })} placeholder="One or two sentences shown on the card" />
        </div>
        <div className="two-fields">
          <div className="field">
            <label htmlFor="libTopic">Topic</label>
            <select id="libTopic" className="select" value={form.topic} onChange={(e) => set({ topic: e.target.value })}>
              <option value="">No topic</option>
              {docs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="libStatus">Visibility</label>
            <select id="libStatus" className="select" value={form.status} onChange={(e) => set({ status: e.target.value as Draft['status'] })}>
              <option value="published">Published: on the site</option>
              <option value="draft">Draft: hidden from readers</option>
            </select>
          </div>
        </div>

        {f === 'md' && (
          <div className="field">
            <label htmlFor="libMd">Markdown text</label>
            <FileDropzone accept=".md,.markdown,.txt,text/markdown,text/plain" title="Choose a .md file" hint="or drop it here, or paste the text below" onFile={readMarkdown} />
            <textarea id="libMd" className="lib-md" value={form.body} onChange={(e) => set({ body: e.target.value })} placeholder={'# Title\n\nText of the file…'} spellCheck={false} />
          </div>
        )}
      </div>

      {f === 'blog' && (
        <RichEditor
          contentKey={0}
          html={item?.body ?? ''}
          doc="library"
          docTitle="Blog"
          pageTitle={form.title}
          onReady={(html) => set({ body: html })}
          onChange={(html) => set({ body: html })}
          onUploading={setPicturesUploading}
          onSave={() => !busy && save()}
        />
      )}

      <div className="lib-actions">
        {error && <div className="form-error" role="alert">{error}</div>}
        {!isNew && (
          <button className="btn ghost" type="button" onClick={remove} disabled={busy}>
            Remove
          </button>
        )}
        <span className="spacer" />
        <button className="btn" type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button className="btn primary" type="button" onClick={save} disabled={busy || !form.title.trim()}>
          {saving ? 'Saving…' : uploading ? 'Uploading…' : 'Save'}
        </button>
      </div>
    </div>
  );
}
