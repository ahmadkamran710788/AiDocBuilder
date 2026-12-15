'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { SearchHit } from '@/lib/search';

type Message = { from: 'bot' | 'me'; text: string; links?: SearchHit[] };

const GREETING: Message = { from: 'bot', text: 'Hi! Tell me which page to open, for example “open Create a process”, or type a word to find where it is explained.' };
/** "open", "go to", "show me"… at the start means: take me there. */
const OPEN_VERB = /^(?:please\s+)?(?:can you\s+|could you\s+)?(?:open|go ?to|show(?: me)?|take me to|navigate to|bring me to|launch|view|read)\s+/i;
const FILLER = new Set(['the', 'a', 'an', 'page', 'pages', 'guide', 'document', 'doc', 'article', 'about', 'on', 'for', 'of', 'to', 'please', 'how', 'do', 'i', 'what', 'is', 'where', 'find', 'search', 'me', 'titled', 'called', 'named']);
const clean = (s: string) => s.replace(/[“”"'?!.,:]/g, ' ').replace(/\s+/g, ' ').trim();

async function find(q: string): Promise<SearchHit[]> {
  if (q.length < 2) return [];
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
  return ((await res.json()) as { hits: SearchHit[] }).hits;
}

/** Floating helper on the reading pages: opens a page by its title and lists where a word is explained. Not an AI. */
export function ChatBot() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, open]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  // Staff screens have their own tools.
  if (pathname.startsWith('/admin')) return null;

  const go = (hit: SearchHit) => {
    if (/^https?:/.test(hit.href)) window.open(hit.href, '_blank', 'noopener');
    else router.push(hit.href);
  };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const said = text.trim();
    if (!said || busy) return;
    setText('');
    setMessages((m) => [...m, { from: 'me', text: said }]);
    setBusy(true);
    let reply: Message;
    try {
      const wantsOpen = OPEN_VERB.test(said);
      const asked = clean(said.replace(OPEN_VERB, ''));
      let hits = await find(asked);
      // "open the page about keys": try again with only the words that carry meaning.
      const core = asked.split(' ').filter((w) => !FILLER.has(w.toLowerCase())).join(' ');
      if (!hits.length && core && core !== asked) hits = await find(core);

      const same = (h: SearchHit) => [asked, core].includes(h.title.toLowerCase()) || h.title.toLowerCase() === asked.toLowerCase() || h.title.toLowerCase() === core.toLowerCase();
      const exact = hits.find(same);
      // Whole pages and library items whose TITLE matched (not a heading, not body text).
      const byTitle = hits.filter((h) => !h.href.includes('#') && !h.snippet);
      const target = exact ?? (byTitle.length === 1 ? byTitle[0] : undefined);

      if (!hits.length) reply = { from: 'bot', text: `I could not find anything for “${asked}”. Try the page title or one word from it.` };
      else if (wantsOpen && target) {
        go(target);
        reply = { from: 'bot', text: `Opening “${target.title}”.`, links: [target] };
      } else reply = { from: 'bot', text: wantsOpen ? 'More than one page matches. Which one?' : 'This is where I found it:', links: hits.slice(0, 6) };
    } catch {
      reply = { from: 'bot', text: 'The search could not be reached. Try again.' };
    }
    setMessages((m) => [...m, reply]);
    setBusy(false);
  }

  return (
    <div className="chatbot">
      {open && (
        <section className="chat-panel" aria-label="Help assistant">
          <header>
            <b>Help assistant</b>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close the assistant">
              ×
            </button>
          </header>
          <div className="chat-log" ref={log} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>
                <p>{m.text}</p>
                {m.links?.map((h) => (
                  <button key={h.href} type="button" className="chat-link" onClick={() => go(h)}>
                    <b>{h.title}</b>
                    <span>{h.context}</span>
                  </button>
                ))}
              </div>
            ))}
            {busy && (
              <div className="chat-msg bot">
                <p>Looking…</p>
              </div>
            )}
          </div>
          <form onSubmit={send}>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="open Create a process" aria-label="Message" autoComplete="off" />
            <button type="submit" disabled={busy || !text.trim()}>
              Send
            </button>
          </form>
        </section>
      )}
      <button type="button" className="chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close the help assistant' : 'Open the help assistant'}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
      </button>
    </div>
  );
}
