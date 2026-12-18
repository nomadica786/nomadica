import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_HOME_SECTIONS, NEW_SECTION_DATA, SECTION_TYPES, parseSectionData, toSection } from '@/lib/content/sections';
import { isSafeHref, safeHref, youTubeId } from '@/lib/content/links';
import { getPageSections, getTravelVideos } from '@/lib/content/read';

describe('links', () => {
  it('accepts site paths and https links only', () => {
    expect(isSafeHref('/shop')).toBe(true);
    expect(isSafeHref('https://instagram.com/nomadica')).toBe(true);
    expect(isSafeHref('//evil.com')).toBe(false);
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('http://insecure.com')).toBe(false);
    expect(safeHref('javascript:alert(1)')).toBe('/shop');
  });

  it('reads YouTube ids from every common link form', () => {
    expect(youTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youTubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youTubeId('https://youtube.com/shorts/dQw4w9WgXcQ?feature=share')).toBe('dQw4w9WgXcQ');
    expect(youTubeId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(youTubeId('https://vimeo.com/123')).toBeNull();
  });
});

describe('section schemas', () => {
  it('accepts a complete image banner', () => {
    const r = parseSectionData('image_banner', { image: 'https://x.supabase.co/a.jpg', alt: '', label: 'Shop', href: '/shop', aspect: 'wide' });
    expect(r.ok).toBe(true);
  });

  it('rejects a missing image, a bad link and a non-YouTube video', () => {
    expect(parseSectionData('image_banner', { image: '', alt: '', label: 'Shop', href: '/shop', aspect: 'wide' }).ok).toBe(false);
    expect(parseSectionData('image_banner', { image: '/a.jpg', alt: '', label: 'Shop', href: 'javascript:x', aspect: 'wide' }).ok).toBe(false);
    expect(parseSectionData('video_row', { title: 'Films', videos: [{ url: 'https://vimeo.com/1', title: '' }] }).ok).toBe(false);
  });

  it('rejects unknown types and a grid with one tile', () => {
    expect(parseSectionData('popup', {}).ok).toBe(false);
    expect(parseSectionData('image_grid', { title: '', tiles: [{ image: '/a.jpg', alt: '', caption: '', href: '/shop' }] }).ok).toBe(false);
  });

  it('has an empty template for every type', () => {
    for (const t of SECTION_TYPES) expect(NEW_SECTION_DATA[t]).toBeDefined();
  });

  it('skips database rows that do not match their schema', () => {
    expect(toSection({ id: '1', type: 'image_banner', position: 1, is_active: true, data: { image: '' } })).toBeNull();
    expect(toSection({ id: '2', type: 'about', position: 1, is_active: true, data: {} })?.type).toBe('about');
  });

  it('default layout is valid and matches today\'s home page order', () => {
    for (const s of DEFAULT_HOME_SECTIONS) expect(parseSectionData(s.type, s.data).ok).toBe(true);
    expect(DEFAULT_HOME_SECTIONS.map((s) => s.type)).toEqual([
      'hero_slider', 'collections_grid', 'product_row', 'product_row', 'image_banner', 'ticker',
      'product_row', 'product_row', 'testimonials', 'product_row', 'product_row', 'image_banner',
      'product_row', 'journal', 'about', 'journey_banner',
    ]);
  });
});

describe('reading content', () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllGlobals();
  });

  it('uses the built-in layout when Supabase is not set up', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    expect(await getPageSections('home')).toBe(DEFAULT_HOME_SECTIONS);
    expect(await getTravelVideos()).toBeNull();
  });

  it('falls back when the request fails or returns nothing', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://demo.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await getPageSections('home')).toBe(DEFAULT_HOME_SECTIONS);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]')));
    expect(await getPageSections('home')).toBe(DEFAULT_HOME_SECTIONS);
  });

  it('returns saved sections in order, tagged so saves refresh them', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://demo.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    const rows = [
      { id: 'a', type: 'text_block', position: 10, is_active: true, data: { heading: 'Hello', body: '', buttonText: '', buttonHref: '', align: 'center' } },
      { id: 'b', type: 'about', position: 20, is_active: true, data: {} },
    ];
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(rows)));
    vi.stubGlobal('fetch', fetchMock);
    const sections = await getPageSections('home');
    expect(sections.map((s) => s.id)).toEqual(['a', 'b']);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('is_active=eq.true');
    expect(init.next.tags).toContain('content:home');
  });

  it('turns saved videos into ids and skips bad links', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://demo.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    const rows = [
      { youtube_url: 'https://youtu.be/dQw4w9WgXcQ', title: 'Ladakh', channel_name: '' },
      { youtube_url: 'not a link', title: 'x', channel_name: 'y' },
    ];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(rows))));
    expect(await getTravelVideos()).toEqual([{ videoId: 'dQw4w9WgXcQ', title: 'Ladakh', channelTitle: 'Nomadica' }]);
  });
});
