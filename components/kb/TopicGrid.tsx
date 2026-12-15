'use client';

import type { KbTopic } from './types';

/** "Documentation by topic": each card filters the library to that topic. */
export function TopicGrid({ topics, onPick }: { topics: KbTopic[]; onPick: (id: string) => void }) {
  return (
    <section id="topics" aria-labelledby="topics-h" className="kb-topics">
      <h3 id="topics-h">Documentation by topic</h3>
      <div className="grid">
        {topics.map((t) => (
          <a key={t.id} href="#library" className="kb-card" onClick={() => onPick(t.id)}>
            <span className="name">{t.name}</span>
            <span className="desc">{t.description}</span>
            <span className="more">View resources →</span>
          </a>
        ))}
      </div>
    </section>
  );
}
