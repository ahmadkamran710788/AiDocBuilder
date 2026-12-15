'use client';

import type { Doc } from '@/lib/content';
import type { Resource } from '@/lib/resources';
import { FORMAT_NAME, fileSize } from './labels';

type Props = { resources: Resource[]; docs: Doc[]; selectedId?: string; onEdit: (r: Resource) => void };

/** Every library item, drafts included. */
export function ResourceTable({ resources, docs, selectedId, onEdit }: Props) {
  const topic = (id: string) => docs.find((d) => d.id === id)?.title ?? '—';
  if (!resources.length) {
    return <div className="ed-blank"><b>The library is empty</b><span>Add a video, PDF, Markdown file, article or link. It appears on the Knowledge Base home page once published.</span></div>;
  }
  return (
    <div className="table-wrap lib-table">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Kind</th>
            <th>Topic</th>
            <th>Status</th>
            <th>Size</th>
          </tr>
        </thead>
        <tbody>
          {resources.map((r) => (
            <tr key={r.id} className={r.id === selectedId ? 'on' : ''} onClick={() => onEdit(r)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onEdit(r)}>
              <td>{r.title}</td>
              <td>{FORMAT_NAME[r.format]}</td>
              <td>{topic(r.topic)}</td>
              <td>
                <span className={`pill ${r.status === 'published' ? 'published' : 'draft'}`}>{r.status === 'published' ? 'Published' : 'Draft'}</span>
              </td>
              <td>{r.source === 'upload' ? fileSize(r.bytes) : r.source === 'link' ? 'Link' : 'Text'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
