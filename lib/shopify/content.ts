// lib/shopify/content.ts
//
// Home-page banners and the travel videos, edited by the store team in Shopify Admin
// (Content -> Metaobjects) instead of in code. Each reader falls back to the artwork and
// videos that ship with the site, so the page never goes blank when nothing is set up yet
// or Shopify can't be reached.
//
// Shopify setup (both definitions need Storefront read access turned on):
//   banner        title, placement, desktop_image, mobile_image, target_link, alt_text,
//                 sort_order, is_active
//   travel_video  title, youtube_url, channel_name, sort_order, is_active
import { ShopifyStorefrontClient } from './client';
import { getEnvironment } from '@/utils/env';

/** Where a banner shows on the home page. */
export type BannerPlacement = 'hero' | 'mid_banner_1' | 'mid_banner_2';
const PLACEMENTS: readonly BannerPlacement[] = ['hero', 'mid_banner_1', 'mid_banner_2'];

export interface Banner {
  id: string;
  placement: BannerPlacement;
  /** Headline for screen readers and search engines (the artwork usually has it baked in). */
  title: string;
  desktopImage: string;
  /** Optional portrait crop for phones. */
  mobileImage?: string;
  /** Describes the photo; empty when the title says enough. */
  alt: string;
  href: string;
  sortOrder: number;
}

export interface HomeBanners {
  hero: Banner[];
  mid_banner_1: Banner | null;
  mid_banner_2: Banner | null;
}

export interface TravelVideo {
  videoId: string;
  title: string;
  channelTitle: string;
}

/** The artwork that shipped with the site, used until banners are added in Shopify. */
export const DEFAULT_BANNERS: HomeBanners = {
  hero: [
    {
      id: 'default-hero-1',
      placement: 'hero',
      title: 'Wear your journey. Travel-inspired T-shirts',
      desktopImage: '/Main Banner 1.jpg',
      alt: 'Three Nomadica travel T-shirts displayed at a riverside campsite beside a vintage camper van',
      href: '/shop',
      sortOrder: 1,
    },
    {
      id: 'default-hero-2',
      placement: 'hero',
      title: 'Travel beyond limits with Nomadica. Apparel for modern explorers',
      desktopImage: '/Main Banner 2.jpg',
      alt: 'A traveller in a sun hat looking out over a turquoise bay and a green island',
      href: '/shop',
      sortOrder: 2,
    },
    {
      id: 'default-hero-3',
      placement: 'hero',
      title: 'Go where others only dream. Apparel for modern explorers',
      desktopImage: '/Main Banner 4.jpg',
      alt: 'A glowing igloo under the northern lights in a snowy mountain valley',
      href: '/shop',
      sortOrder: 3,
    },
  ],
  mid_banner_1: {
    id: 'default-mid-1',
    placement: 'mid_banner_1',
    title: 'Explore the world: every journey tells a story. Read the Nomadica story',
    desktopImage: '/youtube shorts banner 1.jpg',
    alt: '',
    href: '/brand/story',
    sortOrder: 1,
  },
  mid_banner_2: {
    id: 'default-mid-2',
    placement: 'mid_banner_2',
    title: 'Shop all Nomadica travel apparel',
    desktopImage: '/Home-Banner2.jpg',
    alt: '',
    href: '/shop',
    sortOrder: 1,
  },
};

const FIELDS = `
  fields {
    key
    value
    reference {
      ... on MediaImage { image { url altText } }
      ... on GenericFile { url }
    }
  }
`;

const BANNERS_QUERY = `
  query HomeBanners {
    metaobjects(type: "banner", first: 50) { nodes { id handle ${FIELDS} } }
  }
`;

const VIDEOS_QUERY = `
  query TravelVideos {
    metaobjects(type: "travel_video", first: 100) { nodes { id handle ${FIELDS} } }
  }
`;

type Field = { key: string; value: string | null; reference?: { image?: { url?: string; altText?: string | null }; url?: string } | null };
type Node = { id: string; handle: string; fields: Field[] };

/** Re-read Shopify at most once a minute, so edits in Admin show up within a minute. */
const REVALIDATE_SECONDS = 60;

function client(): ShopifyStorefrontClient | null {
  const shopUrl = getEnvironment().shopUrl;
  const token = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim();
  return shopUrl && token ? new ShopifyStorefrontClient(shopUrl, token) : null;
}

async function fetchNodes(query: string): Promise<Node[] | null> {
  const c = client();
  if (!c) return null;
  try {
    const data = await c.request<{ metaobjects?: { nodes?: Node[] } }>(query, undefined, 'storefront', {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    return data?.metaobjects?.nodes ?? [];
  } catch (err) {
    console.error('Failed to load Shopify metaobjects:', err);
    return null;
  }
}

function reader(node: Node) {
  const field = (key: string) => node.fields.find((f) => f.key === key);
  return {
    text: (key: string) => field(key)?.value?.trim() ?? '',
    image: (key: string) => {
      const ref = field(key)?.reference;
      return { url: ref?.image?.url || ref?.url || '', alt: ref?.image?.altText?.trim() || '' };
    },
    /** Unset means active, so a banner shows unless someone switches it off. */
    active: () => field('is_active')?.value !== 'false',
    order: () => {
      const n = parseInt(field('sort_order')?.value ?? '', 10);
      return Number.isFinite(n) ? n : 999;
    },
  };
}

/** Only links inside this site, or full https links, are used; anything else goes to /shop. */
function safeHref(value: string): string {
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  if (/^https:\/\//i.test(value)) return value;
  return '/shop';
}

function toPlacement(value: string): BannerPlacement | null {
  const v = value.toLowerCase().replace(/[\s-]+/g, '_');
  return (PLACEMENTS as readonly string[]).includes(v) ? (v as BannerPlacement) : null;
}

/**
 * Banners for the home page. Each placement uses Shopify's active banners when there are
 * any, and the built-in artwork otherwise, so the team can replace one slot at a time.
 */
export async function getHomeBanners(): Promise<HomeBanners> {
  const nodes = await fetchNodes(BANNERS_QUERY);
  if (!nodes?.length) return DEFAULT_BANNERS;

  const banners: Banner[] = [];
  for (const node of nodes) {
    const r = reader(node);
    const placement = toPlacement(r.text('placement'));
    const desktop = r.image('desktop_image');
    if (!placement || !desktop.url || !r.active()) continue;
    const mobile = r.image('mobile_image');
    banners.push({
      id: node.id,
      placement,
      title: r.text('title'),
      desktopImage: desktop.url,
      mobileImage: mobile.url || undefined,
      alt: r.text('alt_text') || desktop.alt,
      href: safeHref(r.text('target_link')),
      sortOrder: r.order(),
    });
  }
  banners.sort((a, b) => a.sortOrder - b.sortOrder);

  const of = (p: BannerPlacement) => banners.filter((b) => b.placement === p);
  const hero = of('hero');
  return {
    hero: hero.length ? hero : DEFAULT_BANNERS.hero,
    mid_banner_1: of('mid_banner_1')[0] ?? DEFAULT_BANNERS.mid_banner_1,
    mid_banner_2: of('mid_banner_2')[0] ?? DEFAULT_BANNERS.mid_banner_2,
  };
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

/**
 * Travel videos added in Shopify, in sort order. Returns null when none are set up (or
 * Shopify can't be reached), so the caller keeps its built-in list.
 */
export async function getShopifyTravelVideos(): Promise<TravelVideo[] | null> {
  const nodes = await fetchNodes(VIDEOS_QUERY);
  if (!nodes?.length) return null;

  const videos = nodes
    .map((node) => {
      const r = reader(node);
      const videoId = youTubeId(r.text('youtube_url'));
      if (!videoId || !r.active()) return null;
      return {
        video: { videoId, title: r.text('title') || 'Nomadica travel film', channelTitle: r.text('channel_name') || 'Nomadica' },
        order: r.order(),
      };
    })
    .filter((v): v is { video: TravelVideo; order: number } => v !== null)
    .sort((a, b) => a.order - b.order)
    .map((v) => v.video);

  return videos.length ? videos : null;
}
