// lib/content/sections.ts
//
// The home page is an ordered list of sections that staff edit in /admin. Each section has
// a type and a `data` object whose shape depends on the type. The schemas here are the only
// place that shape is defined: the admin forms, the server actions and the public renderer
// all use them.
import { z } from 'zod';
import { isImageUrl, isSafeHref, youTubeId } from './links';

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, label: string) => z.string().trim().min(1, `${label} is required`).max(max);
const href = z.string().trim().max(500).refine(isSafeHref, 'Use a link that starts with / or https://');
const image = z.string().trim().max(1000).refine(isImageUrl, 'Upload an image');
const optionalImage = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === '' || isImageUrl(v), 'Upload an image')
  .optional();
const youtube = z.string().trim().max(300).refine((v) => youTubeId(v) !== null, 'Paste a YouTube link');

export const SECTION_SCHEMAS = {
  hero_slider: z.object({
    slides: z
      .array(
        z.object({
          image,
          mobileImage: optionalImage,
          alt: text(200),
          title: text(160),
          href,
        }),
      )
      .min(1, 'Add at least one slide')
      .max(8),
  }),
  image_banner: z.object({
    image,
    mobileImage: optionalImage,
    alt: text(200),
    label: required(160, 'Banner title'),
    href,
    aspect: z.enum(['hero', 'wide', 'strip']),
  }),
  image_grid: z.object({
    title: text(120),
    tiles: z
      .array(z.object({ image, alt: text(200), caption: text(80), href }))
      .min(2, 'Add at least two tiles')
      .max(4),
  }),
  product_row: z.object({
    /** Empty for a collection row = use the collection's own title from Shopify. */
    title: text(80),
    source: z.enum(['new', 'best', 'collection']),
    /** Shopify collection handle. Empty with `collectionSlot` = the nth collection in the home order. */
    collectionHandle: text(120).optional(),
    collectionSlot: z.number().int().min(0).max(20).optional(),
    background: z.enum(['sand', 'white', 'image']),
    backgroundImage: optionalImage,
  }),
  collections_grid: z.object({
    /** Heading above the cards; empty = "Discover by Collections". */
    title: text(120).optional(),
    /** Background behind the cards; empty = the world map. */
    backgroundImage: optionalImage,
    /** Shopify collection handles in display order; empty = every collection in the usual order. */
    handles: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  }),
  text_block: z.object({
    heading: required(120, 'Heading'),
    body: text(1200),
    buttonText: text(40),
    buttonHref: z.string().trim().max(500).refine((v) => v === '' || isSafeHref(v), 'Use a link that starts with / or https://'),
    align: z.enum(['left', 'center']),
  }),
  video_row: z.object({
    title: required(80, 'Title'),
    videos: z.array(z.object({ url: youtube, title: text(120) })).min(1, 'Add at least one video').max(8),
  }),
  ticker: z.object({}),
  testimonials: z.object({}),
  journal: z.object({}),
  about: z.object({}),
  journey_banner: z.object({}),
} as const;

export type SectionType = keyof typeof SECTION_SCHEMAS;
export type SectionData<T extends SectionType = SectionType> = z.infer<(typeof SECTION_SCHEMAS)[T]>;

export interface Section<T extends SectionType = SectionType> {
  id: string;
  type: T;
  position: number;
  isActive: boolean;
  data: SectionData<T>;
}

export const SECTION_TYPES = Object.keys(SECTION_SCHEMAS) as SectionType[];

/** Names and help text for the admin's "Add section" picker. */
export const SECTION_INFO: Record<SectionType, { label: string; help: string; editable: boolean }> = {
  hero_slider: { label: 'Hero slideshow', help: 'Large slides at the top of the page.', editable: true },
  image_banner: { label: 'Image banner', help: 'One wide image with a link.', editable: true },
  image_grid: { label: 'Image grid', help: '2 to 4 images side by side, each with a link.', editable: true },
  product_row: { label: 'Product row', help: 'New arrivals, best sellers or a collection.', editable: true },
  collections_grid: { label: 'Collections', help: 'The "Discover by Collections" cards: heading, background and which collections show.', editable: true },
  text_block: { label: 'Text', help: 'A heading, a paragraph and an optional button.', editable: true },
  video_row: { label: 'Videos', help: 'A row of YouTube videos.', editable: true },
  ticker: { label: 'Highlights strip', help: 'The scrolling strip of brand highlights.', editable: false },
  testimonials: { label: 'Reviews', help: 'Customer reviews (shown once real reviews are connected).', editable: false },
  journal: { label: 'Latest articles', help: 'The three newest blog posts.', editable: false },
  about: { label: 'About Nomadica', help: 'The brand story block.', editable: false },
  journey_banner: { label: 'Journey banner', help: 'The closing banner.', editable: false },
};

/** Empty data for a new section of each type, used by "Add section". */
export const NEW_SECTION_DATA: { [T in SectionType]: SectionData<T> } = {
  hero_slider: { slides: [{ image: '', mobileImage: '', alt: '', title: '', href: '/shop' }] },
  image_banner: { image: '', mobileImage: '', alt: '', label: '', href: '/shop', aspect: 'wide' },
  image_grid: {
    title: '',
    tiles: [
      { image: '', alt: '', caption: '', href: '/shop' },
      { image: '', alt: '', caption: '', href: '/shop' },
    ],
  },
  product_row: { title: '', source: 'collection', collectionHandle: '', background: 'white', backgroundImage: '' },
  collections_grid: { title: '', backgroundImage: '', handles: [] },
  text_block: { heading: '', body: '', buttonText: '', buttonHref: '', align: 'center' },
  video_row: { title: '', videos: [{ url: '', title: '' }] },
  ticker: {},
  testimonials: {},
  journal: {},
  about: {},
  journey_banner: {},
};

/** Validates `data` for `type`. Returns the cleaned data or the first error message. */
export function parseSectionData(type: string, data: unknown):
  | { ok: true; type: SectionType; data: SectionData }
  | { ok: false; error: string } {
  if (!(SECTION_TYPES as string[]).includes(type)) return { ok: false, error: 'Unknown section type' };
  const result = SECTION_SCHEMAS[type as SectionType].safeParse(data);
  if (!result.success) return { ok: false, error: result.error.issues[0]?.message ?? 'Check the fields' };
  return { ok: true, type: type as SectionType, data: result.data };
}

/** Rows from the database that don't match their schema are skipped, never shown half-broken. */
export function toSection(row: { id: string; type: string; position: number; is_active: boolean; data: unknown }): Section | null {
  const parsed = parseSectionData(row.type, row.data);
  if (!parsed.ok) return null;
  return { id: row.id, type: parsed.type, position: row.position, isActive: row.is_active, data: parsed.data };
}

const s = <T extends SectionType>(id: string, type: T, data: SectionData<T>): Section =>
  ({ id: `default-${id}`, type, position: 0, isActive: true, data }) as Section;

/**
 * Today's home page, section by section. Used when the database isn't set up or can't be
 * reached, and as the seed for the database (supabase/seed.sql mirrors this list).
 */
export const DEFAULT_HOME_SECTIONS: Section[] = [
  s('hero', 'hero_slider', {
    slides: [
      { image: '/Main Banner 1.jpg', mobileImage: '', alt: 'Three Nomadica travel T-shirts displayed at a riverside campsite beside a vintage camper van', title: 'Wear your journey. Travel-inspired T-shirts', href: '/shop' },
      { image: '/Main Banner 2.jpg', mobileImage: '', alt: 'A traveller in a sun hat looking out over a turquoise bay and a green island', title: 'Travel beyond limits with Nomadica. Apparel for modern explorers', href: '/shop' },
      { image: '/Main Banner 4.jpg', mobileImage: '', alt: 'A glowing igloo under the northern lights in a snowy mountain valley', title: 'Go where others only dream. Apparel for modern explorers', href: '/shop' },
    ],
  }),
  s('collections', 'collections_grid', {}),
  s('new', 'product_row', { title: 'New Arrivals', source: 'new', background: 'sand' }),
  s('best', 'product_row', { title: 'Bestsellers', source: 'best', background: 'white' }),
  s('banner-1', 'image_banner', { image: '/youtube shorts banner 1.jpg', mobileImage: '', alt: '', label: 'Explore the world: every journey tells a story. Read the Nomadica story', href: '/brand/story', aspect: 'wide' }),
  s('ticker', 'ticker', {}),
  s('collection-1', 'product_row', { title: '', source: 'collection', collectionSlot: 0, background: 'white' }),
  s('collection-2', 'product_row', { title: '', source: 'collection', collectionSlot: 1, background: 'sand' }),
  s('testimonials', 'testimonials', {}),
  s('collection-3', 'product_row', { title: '', source: 'collection', collectionSlot: 2, background: 'white' }),
  s('collection-4', 'product_row', { title: '', source: 'collection', collectionSlot: 3, background: 'image', backgroundImage: '/beach-bg.jpg' }),
  s('banner-2', 'image_banner', { image: '/Home-Banner2.jpg', mobileImage: '', alt: '', label: 'Shop all Nomadica travel apparel', href: '/shop', aspect: 'strip' }),
  s('collection-5', 'product_row', { title: '', source: 'collection', collectionSlot: 4, background: 'white' }),
  s('journal', 'journal', {}),
  s('about', 'about', {}),
  s('journey', 'journey_banner', {}),
].map((section, i) => ({ ...section, position: (i + 1) * 10 }));
