import type { Metadata } from 'next';
import { LibraryAdmin } from '@/components/library-admin/LibraryAdmin';
import { listDocs } from '@/lib/content';
import { staffPage } from '@/lib/guard';
import { listResources } from '@/lib/resources';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Library · Admin', robots: { index: false } };

export default async function AdminLibrary() {
  const user = await staffPage();
  const [docs, resources] = await Promise.all([listDocs(), listResources(false)]);
  return <LibraryAdmin user={user} docs={docs} initial={resources} />;
}
