// lib/content/links.ts
//
// Checks for links and media URLs that staff type into the content admin.

/** A link inside this site ("/shop") or a full https link. */
export function isSafeHref(value: string): boolean {
  const v = value.trim();
  if (v.startsWith('/') && !v.startsWith('//')) return true;
  return /^https:\/\/[^\s]+$/i.test(v);
}

/** Only links inside this site, or full https links, are used; anything else goes to /shop. */
export function safeHref(value: string | null | undefined): string {
  const v = (value ?? '').trim();
  return v && isSafeHref(v) ? v : '/shop';
}

/** An image the site can show: a file in /public or an https URL. */
export function isImageUrl(value: string): boolean {
  const v = value.trim();
  return (v.startsWith('/') && !v.startsWith('//')) || /^https:\/\/[^\s]+$/i.test(v);
}

/** The 11-character id from any common YouTube link (watch, youtu.be, shorts, embed) or a bare id. */
export function youTubeId(input: string): string | null {
  const value = input.trim();
  if (/^[\w-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    if (host === 'youtu.be') return url.pathname.slice(1, 12) || null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const m = url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/);
      if (m) return m[1];
    }
  } catch {
    // Not a URL.
  }
  return null;
}
