'use client';

import { useState } from 'react';
import { Highlight } from '../search/Highlight';

/** One line of the list under the search box. */
export type Suggestion = { href: string; title: string; context: string; /** The sentence around the match, when the words are in the text and not in the title. */ snippet?: string; external?: boolean };

type Props = { title: string; query: string; onQuery: (q: string) => void; suggestions: Suggestion[]; searching: boolean };

/** The top band with the page title and the large search box. Typing lists matches under the box and filters the library below. */
export function HeroSearch({ title, query, onQuery, suggestions, searching }: Props) {
  const [open, setOpen] = useState(false);
  const typed = query.trim().length >= 2;
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return (
    <section id="top" className="kb-hero">
      <div className="kb-hero-in">
        <h1>{title}</h1>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onFocus={() => setOpen(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
        >
          <label htmlFor="hc-search" className="sr-only">
            Search help articles, videos and guides
          </label>
          <span className="icon">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </span>
          <input
            id="hc-search"
            type="search"
            value={query}
            onChange={(e) => {
              onQuery(e.target.value);
              setOpen(true);
            }}
            placeholder="Search e.g. “keys”, “parties”, “preprocessing agents”"
            autoComplete="off"
          />
          <button type="submit">Search</button>
          {open && typed && (
            <div className="results" aria-live="polite">
              {suggestions.map((s) => (
                <a key={s.href} href={s.href} target={s.external ? '_blank' : undefined} rel={s.external ? 'noreferrer' : undefined}>
                  <div className="rt">
                    <Highlight text={s.title} words={words} />
                  </div>
                  {s.snippet && (
                    <div className="rs">
                      …<Highlight text={s.snippet} words={words} />…
                    </div>
                  )}
                  <div className="rc">{s.context}</div>
                </a>
              ))}
              {suggestions.length === 0 && <div className="empty">{searching ? 'Searching…' : 'Nothing matches that search.'}</div>}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
