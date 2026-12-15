'use client';

import { ResourceCard } from './ResourceCard';
import { FORMAT_TABS, type KbFormat, type KbItem, type KbTopic } from './types';

type Props = {
  /** Items matching the topic and the search, before the format tab is applied (used for the tab counts). */
  base: KbItem[];
  shown: KbItem[];
  topics: KbTopic[];
  format: 'all' | KbFormat;
  topic: string;
  query: string;
  onFormat: (f: 'all' | KbFormat) => void;
  onTopic: (t: string) => void;
  onClearSearch: () => void;
  /** True while the search inside guide text is still running. */
  searching: boolean;
};

/** "Knowledge base & video tutorials": format tabs, topic filter and the grid of cards. */
export function Library({ base, shown, topics, format, topic, query, onFormat, onTopic, onClearSearch, searching }: Props) {
  const count = (id: 'all' | KbFormat) => (id === 'all' ? base.length : base.filter((r) => r.format === id).length);
  return (
    <section id="library" aria-labelledby="lib-h" className="kb-library">
      <div className="head">
        <div>
          <h3 id="lib-h">Knowledge base &amp; video tutorials</h3>
          <p>Learn the way that suits you: watch, read, download or ask.</p>
        </div>
        <label className="topic-select">
          Topic
          <select value={topic} onChange={(e) => onTopic(e.target.value)}>
            <option value="all">All topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div role="tablist" aria-label="Filter by format" className="kb-tabs">
        {FORMAT_TABS.map((f) => (
          <button key={f.id} type="button" role="tab" aria-selected={format === f.id} className={format === f.id ? 'on' : 'kb-pill'} onClick={() => onFormat(f.id)}>
            {f.label} <span>{count(f.id)}</span>
          </button>
        ))}
      </div>

      {query.trim() && (
        <p className="kb-result-line">
          Showing {shown.length} result{shown.length === 1 ? '' : 's'} for “{query.trim()}” ·{' '}
          <button type="button" onClick={onClearSearch}>
            Clear search
          </button>
        </p>
      )}

      <div className="kb-grid">
        {shown.map((item) => (
          <ResourceCard key={`${item.format}:${item.id}`} item={item} />
        ))}
      </div>

      {shown.length === 0 && !searching && (
        <div className="kb-empty">
          <p>
            <b>No resources match that search.</b>
          </p>
          <p>Try another keyword, or clear the search and filter by format or topic instead.</p>
          <a href="#topics">Browse documentation by topic</a>
        </div>
      )}
    </section>
  );
}
