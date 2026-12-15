'use client';

const icon = { 'aria-hidden': true, width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'var(--accent)', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** "Find what you need": four shortcuts into the page. */
export function OverviewCard({ lead, onVideos, onAll }: { lead: string; onVideos: () => void; onAll: () => void }) {
  return (
    <section aria-label="Knowledge base overview" className="kb-overview">
      <div className="grid">
        <div className="kb-panel">
          <h2>Find what you need</h2>
          <p>{lead}</p>
          <div className="tiles">
            <a href="#library" className="kb-card" onClick={onAll}>
              <svg {...icon}>
                <path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
                <path d="M8 7h7M8 11h5" />
              </svg>
              Knowledge base
            </a>
            <a href="#library" className="kb-card" onClick={onVideos}>
              <svg {...icon}>
                <rect x="2" y="5" width="15" height="14" rx="2" />
                <path d="M17 10l5-3v10l-5-3z" />
              </svg>
              Video tutorials
            </a>
            <a href="#topics" className="kb-card">
              <svg {...icon}>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
              Documentation by topic
            </a>
            <a href="#topics" className="kb-card">
              <svg {...icon}>
                <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
              </svg>
              API reference
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
