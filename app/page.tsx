import { Suspense } from 'react';
import { KbFooter } from '@/components/kb/KbFooter';
import { KbHeader } from '@/components/kb/KbHeader';
import { KnowledgeBase } from '@/components/kb/KnowledgeBase';
import { getUser } from '@/lib/auth';
import { getSettings } from '@/lib/content';
import { loadLibrary } from '@/lib/library';

export const dynamic = 'force-dynamic';

/** Knowledge Base home: search, the library of guides, videos, PDFs and links, and documentation by topic. */
export default async function Home() {
  const [{ items, topics }, settings, user] = await Promise.all([loadLibrary(), getSettings(), getUser()]);
  return (
    <div className="kb">
      <KbHeader user={user} current="kb" />
      <main className="kb-main">
        <Suspense>
          <KnowledgeBase title={settings.heroTitle} lead={settings.heroLead} items={items} topics={topics} />
        </Suspense>
      </main>
      <KbFooter settings={settings} />
    </div>
  );
}
