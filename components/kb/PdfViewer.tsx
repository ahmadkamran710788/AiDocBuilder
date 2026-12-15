'use client';

import { useEffect, useState } from 'react';

/** Shows a PDF in the page. `#page=<n>` in the address opens that page. */
export function PdfViewer({ url, title }: { url: string; title: string }) {
  const [page, setPage] = useState('');
  useEffect(() => {
    const read = () => setPage(window.location.hash.match(/page=(\d+)/)?.[1] ?? '');
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  // "fl_attachment" asks Cloudinary to send the file as a download.
  const download = url.replace('/upload/', '/upload/fl_attachment/');
  return (
    <>
      <p className="kb-file-actions">
        <a className="btn primary" href={download}>
          Download PDF
        </a>
        <a className="btn" href={url} target="_blank" rel="noopener noreferrer">
          Open in a new tab ↗
        </a>
      </p>
      {/* The key makes the frame reload when the page number changes. */}
      <iframe key={page} className="kb-pdf" src={`${url}#page=${page || 1}`} title={title} />
    </>
  );
}
