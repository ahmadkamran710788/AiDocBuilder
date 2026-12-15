'use client';

import { useCallback, useState } from 'react';
import { postJson } from '../editor/api';

export type UploadedFile = { url: string; publicId: string; bytes: number; duration: number; pages: number; name: string };
type Ticket = { uploadUrl: string; fields: Record<string, string> };

/**
 * Sends a video or PDF straight from the browser to Cloudinary.
 * The server only issues a short-lived signature; the file itself never
 * passes through it, so large files work on hosts that cap request sizes.
 */
export function useDirectUpload() {
  /** 0–100 while a file is uploading, otherwise null. */
  const [progress, setProgress] = useState<number | null>(null);

  const upload = useCallback(async (file: File, kind: 'video' | 'pdf'): Promise<UploadedFile> => {
    setProgress(0);
    try {
      const ticket = await postJson<Ticket>('/api/admin/resources/sign', { kind });
      const form = new FormData();
      for (const [k, v] of Object.entries(ticket.fields)) form.set(k, v);
      form.set('file', file);
      const result = await new Promise<Record<string, unknown>>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', ticket.uploadUrl);
        xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
        xhr.onerror = () => reject(new Error('The upload was interrupted. Check your connection and try again.'));
        xhr.onload = () => {
          let body: Record<string, unknown> = {};
          try {
            body = JSON.parse(xhr.responseText);
          } catch {
            /* not JSON: handled as a failure below */
          }
          if (xhr.status >= 200 && xhr.status < 300 && typeof body.secure_url === 'string') resolve(body);
          else reject(new Error((body.error as { message?: string } | undefined)?.message ?? `The file storage refused the upload (${xhr.status}).`));
        };
        xhr.send(form);
      });
      return {
        url: String(result.secure_url),
        publicId: String(result.public_id ?? ''),
        bytes: Number(result.bytes) || 0,
        duration: Number(result.duration) || 0,
        pages: Number(result.pages) || 0,
        name: file.name,
      };
    } finally {
      setProgress(null);
    }
  }, []);

  return { upload, progress, uploading: progress !== null };
}
