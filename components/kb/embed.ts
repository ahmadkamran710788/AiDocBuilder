/** Turns a YouTube or Vimeo page address into its embeddable player address (starting at `seconds`). */
export function embedUrl(url: string, seconds = 0): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\./, '');
  const start = Math.max(0, Math.floor(seconds));
  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const id = host === 'youtu.be' ? u.pathname.slice(1) : (u.searchParams.get('v') ?? u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? '');
    return /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ''}` : null;
  }
  if (host.endsWith('vimeo.com')) {
    const id = u.pathname.match(/(\d{6,12})/)?.[1];
    return id ? `https://player.vimeo.com/video/${id}${start ? `#t=${start}s` : ''}` : null;
  }
  return null;
}
