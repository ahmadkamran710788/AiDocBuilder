import type { KbFormat } from './types';

const stroke = { fill: 'none', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** The coloured band at the top of a library card: one look per format. */
export function FormatThumb({ format, badge }: { format: KbFormat; badge?: string }) {
  if (format === 'video') {
    return (
      <div className="kb-thumb video">
        <span className="play">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="#101828">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        {badge && <span className="time">{badge}</span>}
      </div>
    );
  }
  return (
    <div className={`kb-thumb ${format}`}>
      {format === 'chat' && (
        <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" stroke="#1D4ED8" {...stroke}>
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
          <path d="M8 11h8M8 14h5" />
        </svg>
      )}
      {format === 'blog' && (
        <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" stroke="#B54708" {...stroke}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </svg>
      )}
      {format === 'pdf' && (
        <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" stroke="#6B21A8" {...stroke}>
          <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
          <path d="M14 3v5h5" />
          <path d="M12 11v6M9.5 14.5L12 17l2.5-2.5" />
        </svg>
      )}
      {format === 'md' && (
        <svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" stroke="#067647" {...stroke}>
          <rect x="2.5" y="6" width="19" height="12" rx="2" />
          <path d="M6 15V9l2.5 3L11 9v6" />
          <path d="M16 9v6M14 13l2 2 2-2" />
        </svg>
      )}
      {format === 'link' && (
        <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" stroke="#344054" {...stroke}>
          <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
          <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
        </svg>
      )}
      {format === 'guide' && (
        <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" stroke="var(--accent)" {...stroke}>
          <path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
          <path d="M8 7h7M8 11h5" />
        </svg>
      )}
    </div>
  );
}
