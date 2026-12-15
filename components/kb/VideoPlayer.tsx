'use client';

import { useSearchParams } from 'next/navigation';
import { useRef } from 'react';
import { embedUrl } from './embed';

/** Plays an uploaded video, or embeds a YouTube/Vimeo one. `?t=<seconds>` in the address starts at that moment. */
export function VideoPlayer({ url, uploaded, title }: { url: string; uploaded: boolean; title: string }) {
  const start = Math.max(0, Number(useSearchParams().get('t')) || 0);
  const seeked = useRef(false);
  if (uploaded) {
    return (
      <video
        className="kb-video"
        controls
        preload="metadata"
        src={url}
        onLoadedMetadata={(e) => {
          if (start && !seeked.current) {
            seeked.current = true;
            e.currentTarget.currentTime = start;
          }
        }}
      />
    );
  }
  const embed = embedUrl(url, start);
  if (!embed) {
    return (
      <p>
        <a className="btn primary" href={url} target="_blank" rel="noopener noreferrer">
          Watch the video ↗
        </a>
      </p>
    );
  }
  return (
    <div className="kb-video frame">
      <iframe src={embed} title={title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
    </div>
  );
}
