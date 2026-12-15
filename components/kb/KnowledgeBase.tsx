'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { SearchHit } from '@/lib/search';
import { HeroSearch, type Suggestion } from './HeroSearch';
import { Library } from './Library';
import { OverviewCard } from './OverviewCard';
import { TopicGrid } from './TopicGrid';
import { FORMAT_LABEL, FORMAT_TABS, type KbFormat, type KbItem, type KbTopic } from './types';

type Props = { title: string; lead: string; items: KbItem[]; topics: KbTopic[] };

const isFormat = (v: string | null): v is KbFormat => FORMAT_TABS.some((f) => f.id === v && f.id !== 'all');

/** The Knowledge Base home below the header: search, overview, library and topics share one set of filters. */
export function KnowledgeBase({ title, lead, items, topics }: Props) {
  const params = useSearchParams();
  const [format, setFormat] = useState<'all' | KbFormat>('all');
  const [topic, setTopic] = useState('all');
  const [query, setQuery] = useState('');
  /** Guide pages whose TEXT matches the search (titles are matched locally). */
  const [hits, setHits] = useState<SearchHit[]>([]);
  const deepHits = useMemo(() => new Set(hits.map((h) => h.href.split('#')[0])), [hits]);
  /** The text the in-page search last answered for; until it catches up, "no results" is not shown. */
  const [answeredFor, setAnsweredFor] = useState('');

  // Links such as /?format=video or /?topic=user-guide set the filters.
  const pFormat = params.get('format');
  const pTopic = params.get('topic');
  const pQuery = params.get('q');
  useEffect(() => {
    if (isFormat(pFormat)) setFormat(pFormat);
    if (pTopic && topics.some((t) => t.id === pTopic)) setTopic(pTopic);
    if (pQuery) setQuery(pQuery);
  }, [pFormat, pTopic, pQuery, topics]);

  // Search inside the guides' text as well, so a word from the middle of a page still finds it.
  const q = query.trim().toLowerCase();
  useEffect(() => {
    if (q.length < 2) {
      setHits([]);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const data = (await res.json()) as { hits: SearchHit[] };
        setHits(data.hits);
        setAnsweredFor(q);
      } catch {
        /* superseded by a newer search */
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q]);

  const base = useMemo(
    () =>
      items.filter(
        (r) =>
          (topic === 'all' || r.topic === topic) &&
          (!q || `${r.title} ${r.description} ${r.topicName}`.toLowerCase().includes(q) || (r.format === 'guide' && deepHits.has(r.href))),
      ),
    [items, topic, q, deepHits],
  );
  const shown = useMemo(() => base.filter((r) => format === 'all' || r.format === format), [base, format]);

  // Under the search box: library items by title first, then the places inside guides (page or heading).
  const suggestions = useMemo<Suggestion[]>(() => {
    if (q.length < 2) return [];
    const fromLibrary = items
      .filter((r) => r.format !== 'guide' && `${r.title} ${r.description}`.toLowerCase().includes(q))
      .map((r) => ({ href: r.href, title: r.title, context: [FORMAT_LABEL[r.format], r.topicName].filter(Boolean).join(' · '), external: r.external }));
    const fromGuides = hits.map((h) => ({ href: h.href, title: h.title, context: h.context, snippet: h.snippet }));
    const seen = new Set<string>();
    return [...fromLibrary, ...fromGuides].filter((x) => !seen.has(x.href) && seen.add(x.href)).slice(0, 8);
  }, [items, hits, q]);
  const searching = q.length >= 2 && answeredFor !== q;

  const showVideos = () => setFormat('video');

  return (
    <>
      <HeroSearch title={title} query={query} onQuery={setQuery} suggestions={suggestions} searching={searching} />
      <OverviewCard lead={lead} onVideos={showVideos} onAll={() => setFormat('all')} />
      <div id="learn" className="kb-learn">
        <div className="kb-learn-head">
          <div>
            <h2>Browse the knowledge base</h2>
            <p>Documentation, video tutorials and knowledge base</p>
          </div>
          <nav aria-label="Learn sections">
            <a href="#library" onClick={() => setFormat('all')}>
              Knowledge base
            </a>
            <a href="#library" onClick={showVideos}>
              Video tutorials
            </a>
            <a href="#topics">Documentation by topic</a>
          </nav>
        </div>
        <Library searching={searching} base={base} shown={shown} topics={topics} format={format} topic={topic} query={query} onFormat={setFormat} onTopic={setTopic} onClearSearch={() => setQuery('')} />
        <TopicGrid
          topics={topics}
          onPick={(id) => {
            setTopic(id);
            setFormat('all');
            setQuery('');
          }}
        />
      </div>
    </>
  );
}
