'use client';

import { useState } from 'react';
import type { User } from '@/lib/auth';
import type { Doc } from '@/lib/content';
import type { Resource } from '@/lib/resources';
import { AdminTopBar } from '../admin/AdminTopBar';
import { api } from '../editor/api';
import { ResourceForm } from './ResourceForm';
import { ResourceTable } from './ResourceTable';

type Props = { user: User; docs: Doc[]; initial: Resource[] };

/** Admin screen for the Knowledge Base library: videos, PDFs, Markdown files, articles and links. */
export function LibraryAdmin({ user, docs, initial }: Props) {
  const [resources, setResources] = useState(initial);
  /** The item being edited, 'new' for the add form, null for the list alone. */
  const [editing, setEditing] = useState<Resource | 'new' | null>(null);
  const [formKey, setFormKey] = useState(0);

  const reload = async () => setResources((await api<{ resources: Resource[] }>('/api/admin/resources')).resources);
  const open = (target: Resource | 'new' | null) => {
    setEditing(target);
    setFormKey((k) => k + 1); // a fresh form each time
  };

  return (
    <>
      <AdminTopBar user={user} active="library" />
      <section className="editor lib-admin">
        <div className="lib-admin-head">
          <div>
            <h1>Library</h1>
            <p>Videos, PDFs, Markdown files, blog articles and links shown on the Knowledge Base home page. Guides are written under Pages.</p>
          </div>
          <button className="btn primary" type="button" onClick={() => open('new')}>
            + Add to library
          </button>
        </div>
        <div className={`lib-grid${editing ? ' split' : ''}`}>
          <div className="ed-main">
            <ResourceTable resources={resources} docs={docs} selectedId={editing && editing !== 'new' ? editing.id : undefined} onEdit={open} />
          </div>
          {editing && (
            <ResourceForm
              key={formKey}
              item={editing === 'new' ? null : editing}
              docs={docs}
              onCancel={() => open(null)}
              onSaved={async () => {
                await reload();
                open(null);
              }}
              onDeleted={async () => {
                await reload();
                open(null);
              }}
            />
          )}
        </div>
      </section>
    </>
  );
}
