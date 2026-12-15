'use client';

import { useState } from 'react';

type Props = {
  /** What the picker accepts, e.g. "video/*" or ".pdf,application/pdf". */
  accept: string;
  title: string;
  hint: string;
  /** Upload progress 0–100, or null when idle. */
  progress?: number | null;
  disabled?: boolean;
  onFile: (file: File) => void;
};

/** Click or drop to choose one file. Shows a progress bar while it uploads. */
export function FileDropzone({ accept, title, hint, progress = null, disabled, onFile }: Props) {
  const [over, setOver] = useState(false);
  const busy = progress !== null;
  return (
    <label
      className={`drop${over ? ' over' : ''}${busy ? ' busy' : ''}`}
      tabIndex={0}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const file = e.dataTransfer.files[0];
        if (file && !busy && !disabled) onFile(file);
      }}
    >
      <b>{busy ? `Uploading… ${progress}%` : title}</b>
      <span>{busy ? 'Keep this page open until it finishes.' : hint}</span>
      {busy && (
        <span className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress ?? 0}>
          <i style={{ width: `${progress}%` }} />
        </span>
      )}
      <input
        type="file"
        hidden
        accept={accept}
        disabled={busy || disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onFile(file);
        }}
      />
    </label>
  );
}
