// lib/content/demo-collections.ts
//
// A pretend Shopify store for local demo mode: sample collections and products kept in this
// dev server's memory. Same behaviour as the real backend, but nothing reaches Shopify.
import type { CollectionsBackend } from './collections-backend';
import type { AdminCollection, AdminProduct, CollectionInput } from './collections';
import { demoProductStore } from './demo-products';

const gid = (type: 'Collection' | 'Product', n: number) => `gid://shopify/${type}/${n}`;

/** The demo products (lib/content/demo-products.ts) as the collection pages show them. */
const products = (): AdminProduct[] =>
  demoProductStore().map((p) => ({ id: p.id, title: p.title, imageUrl: p.images[0]?.url ?? null, status: p.status }));

type DemoCollection = AdminCollection & { productIds: string[] };

function seed(): DemoCollection[] {
  const make = (n: number, handle: string, title: string, image: string, description: string, productIdx: number[]): DemoCollection => ({
    id: gid('Collection', n),
    handle,
    title,
    description,
    imageUrl: image,
    imageAlt: title,
    productsCount: productIdx.length,
    published: true,
    kind: 'manual',
    updatedAt: new Date().toISOString(),
    products: [],
    productIds: productIdx.map((i) => gid('Product', 9000 + i)),
    tagRules: [],
    matchAll: true,
    membershipEditableHere: true,
  });
  return [
    make(101, 'destination-collection', 'Destination Collection', '/Main Banner 2.jpg', 'Iconic cities and landmarks from around the world', [6, 7, 14]),
    make(102, 'wildlife-and-safari', 'Wildlife & Safari Collection', '/features.jpg', 'Majestic animals and nature-inspired designs', [2, 3, 13]),
    make(103, 'adventure-and-trekking-collections', 'Adventure & Trekking Collection', '/Main Banner 4.jpg', 'Mountain peaks and outdoor expedition themes', [0, 9, 10, 11]),
    make(104, 'travel-quotes', 'Travel Quotes Collection', '/journal-banner.jpg', 'Inspiring words for the wandering soul', [1, 8]),
    { ...make(105, 'beach-vibes', 'Beach Vibes Collection', '/beach-bg.jpg', 'Coastal living and ocean-inspired designs', []), kind: 'smart', tagRules: [{ tag: 'beach' }] },
  ];
}

const g = globalThis as unknown as { __nomadicaDemoCollections?: DemoCollection[] };
const store = () => (g.__nomadicaDemoCollections ??= seed());

/** Manual demo collections that contain a product (for the product editor). */
export function demoCollectionIdsFor(productId: string): string[] {
  return store().filter((c) => c.kind === 'manual' && c.productIds.includes(productId)).map((c) => c.id);
}

/** Puts a product into exactly these manual demo collections. */
export function setDemoCollectionsFor(productId: string, collectionIds: string[]): void {
  for (const c of store()) {
    if (c.kind !== 'manual') continue;
    const has = c.productIds.includes(productId);
    const wants = collectionIds.includes(c.id);
    if (wants && !has) c.productIds.push(productId);
    if (!wants && has) c.productIds = c.productIds.filter((p) => p !== productId);
  }
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'collection';

/** Smart demo collections match products whose title contains the tag word. */
function members(c: DemoCollection): string[] {
  if (c.kind === 'manual') return c.productIds;
  const tags = c.tagRules.map((r) => r.tag.toLowerCase());
  const matches = (p: AdminProduct) => {
    const hits = tags.map((t) => p.title.toLowerCase().includes(t));
    return c.matchAll ? hits.every(Boolean) : hits.some(Boolean);
  };
  return products().filter(matches).map((p) => p.id);
}

const view = (c: DemoCollection): AdminCollection => {
  const ids = members(c);
  const { productIds: _omit, ...rest } = c; // eslint-disable-line @typescript-eslint/no-unused-vars
  return {
    ...structuredClone(rest),
    productsCount: ids.length,
    products: c.kind === 'manual' ? ids.map((id) => products().find((p) => p.id === id)).filter((p): p is AdminProduct => !!p) : [],
  };
};

export const demoCollections: CollectionsBackend = {
  mode: 'demo',
  async list() {
    return store()
      .map(view)
      .map(({ id, handle, title, imageUrl, productsCount, published, kind, updatedAt }) => ({ id, handle, title, imageUrl, productsCount, published, kind, updatedAt }))
      .sort((a, b) => a.title.localeCompare(b.title));
  },
  async get(id) {
    const c = store().find((x) => x.id === id);
    return c ? view(c) : null;
  },
  async searchProducts(term) {
    const t = term.trim().toLowerCase();
    return products().filter((p) => !t || p.title.toLowerCase().includes(t)).slice(0, 25);
  },
  async create(input: CollectionInput) {
    const list = store();
    const n = 100 + list.length + 1 + Math.floor(Math.random() * 1000);
    let handle = slug(input.title);
    if (list.some((c) => c.handle === handle)) handle = `${handle}-${n}`;
    list.push({
      id: gid('Collection', n),
      handle,
      title: input.title,
      description: input.description,
      imageUrl: input.imageUrl || null,
      imageAlt: input.imageAlt,
      productsCount: 0,
      published: input.published,
      kind: input.kind,
      updatedAt: new Date().toISOString(),
      products: [],
      productIds: input.kind === 'manual' ? input.productIds : [],
      tagRules: input.kind === 'smart' ? input.tagRules : [],
      matchAll: input.matchAll,
      membershipEditableHere: true,
    });
    return { id: gid('Collection', n) };
  },
  async update(before, input) {
    const c = store().find((x) => x.id === before.id);
    if (!c) return { error: 'This collection no longer exists.' };
    c.title = input.title;
    if (input.descriptionChanged) c.description = input.description;
    if (input.imageUrl) c.imageUrl = input.imageUrl;
    c.imageAlt = input.imageAlt;
    c.published = input.published;
    if (c.kind === 'manual') c.productIds = input.productIds;
    else c.tagRules = input.tagRules;
    c.matchAll = input.matchAll;
    c.updatedAt = new Date().toISOString();
    return { ok: true };
  },
  async setPublished(id, published) {
    const c = store().find((x) => x.id === id);
    if (!c) return { error: 'This collection no longer exists.' };
    c.published = published;
    return { ok: true };
  },
  async remove(id) {
    g.__nomadicaDemoCollections = store().filter((c) => c.id !== id);
    return { ok: true };
  },
};
