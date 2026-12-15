import Link from 'next/link';
import { FormatThumb } from './FormatThumb';
import { FORMAT_CTA, FORMAT_LABEL, type KbItem } from './types';

/** One item in the library grid. */
export function ResourceCard({ item }: { item: KbItem }) {
  const cta = `${FORMAT_CTA[item.format]} →`;
  return (
    <article className="kb-card kb-res">
      <FormatThumb format={item.format} badge={item.badge} />
      <div className="body">
        <div className="tags">
          <span className="fmt">{FORMAT_LABEL[item.format]}</span>
          {item.topicName && <span className="topic">{item.topicName}</span>}
        </div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="foot">
          <span>{item.metaLine}</span>
          {item.external ? (
            <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${FORMAT_CTA[item.format]}: ${item.title}`}>
              {cta}
            </a>
          ) : (
            <Link href={item.href} aria-label={`${FORMAT_CTA[item.format]}: ${item.title}`}>
              {cta}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
