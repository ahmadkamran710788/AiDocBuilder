import type { Metadata } from 'next';
import { Editor } from '@/components/editor/Editor';
import { staffPage } from '@/lib/guard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Pages · Admin', robots: { index: false } };

export default async function Admin() {
  return <Editor user={await staffPage()} />;
}
