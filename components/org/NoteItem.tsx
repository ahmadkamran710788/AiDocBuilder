import type { Note } from '@/lib/tickets';
import { noteTime } from './format';

/** One comment: white for the customer, tinted blue for support. */
export function NoteItem({ note }: { note: Note }) {
  return (
    <div className={`org-note ${note.kind}`}>
      <div className="by">
        <span className="author">{note.author}</span>
        <span className="badge">{note.kind === 'agent' ? 'Support agent' : 'Comment'}</span>
        <span suppressHydrationWarning>{noteTime(note.at)}</span>
      </div>
      <p>{note.text}</p>
    </div>
  );
}
