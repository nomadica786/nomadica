// lib/content/demo-products.ts
//
// Pretend Shopify products for local demo mode, kept in this dev server's memory. The demo
// collections use the same products, so both pages tell one story. Nothing reaches Shopify.
import type { AdminProductDetail, AdminProductSummary, ProductInput } from './products';
import { demoCollectionIdsFor, setDemoCollectionsFor } from './demo-collections';

export const DEMO_PRODUCT_TITLES = [
  'Mountain Calling Tee', 'Wanderlust Map Tee', 'Safari Sunset Tee', 'Elephant Trail Tee', 'Beach Please Tee',
  'Ocean Soul Tee', 'Paris Skyline Tee', 'Kyoto Lanterns Tee', 'Not All Who Wander Tee', 'Trek Mode On Tee',
  'Himalaya Base Camp Tee', 'Desert Nomad Tee', 'Island Time Tee', 'Tiger Tracks Tee', 'Passport Stamps Tee',
];

const SIZES = ['S', 'M', 'L', 'XL'];
let nextVariant = 50000;
const variantGid = () => `gid://shopify/ProductVariant/${nextVariant++}`;

type DemoProduct = AdminProductDetail;

function seed(): DemoProduct[] {
  return DEMO_PRODUCT_TITLES.map((title, i) => ({
    id: `gid://shopify/Product/${9000 + i}`,
    title,
    handle: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
    description: 'Soft 180 GSM cotton, printed on demand in India.',
    status: i === 14 ? 'DRAFT' : 'ACTIVE',
    vendor: i % 3 === 0 ? 'Unitee' : 'Nomadica',
    productType: 'T-Shirt',
    tags: i % 5 === 4 ? ['beach'] : [],
    images: [{ id: `gid://shopify/MediaImage/${7000 + i}`, url: DEMO_PHOTOS[i % DEMO_PHOTOS.length], alt: title }],
    options: [{ name: 'Size', values: SIZES }],
    variants: SIZES.map((s) => ({ id: variantGid(), options: [s], price: '799.00', compareAtPrice: i % 4 === 0 ? '999.00' : '', sku: `NMD-${100 + i}-${s}`, stock: 10, inventoryItemId: `gid://shopify/InventoryItem/${nextVariant}` })),
    collectionIds: [],
    published: i !== 14,
    updatedAt: new Date(Date.now() - (i + 1) * 36e5 * 7).toISOString(),
    createdAt: new Date(Date.now() - (i + 2) * 864e5 * 4).toISOString(),
  }));
}

// Site photos stand in for product shots in demo mode.
const DEMO_PHOTOS = ['/About-us.jpg', '/beach-bg.jpg', '/paddy-img.jpg', '/features.jpg', '/sand-banner.jpg'];

const g = globalThis as unknown as { __nomadicaDemoProductsV3?: DemoProduct[] };
export const demoProductStore = () => (g.__nomadicaDemoProductsV3 ??= seed());

export function demoProductSummary(p: DemoProduct): AdminProductSummary {
  const prices = p.variants.map((v) => Number(v.price));
  return {
    id: p.id,
    title: p.title,
    handle: p.handle,
    status: p.status,
    vendor: p.vendor,
    productType: p.productType,
    createdAt: p.createdAt,
    imageUrl: p.images[0]?.url ?? null,
    totalInventory: p.variants.reduce((n, v) => n + v.stock, 0),
    variantsCount: p.variants.length,
    minPrice: String(Math.min(...prices)),
    maxPrice: String(Math.max(...prices)),
    published: p.published,
  };
}

export const demoProducts = {
  mode: 'demo' as const,
  async list(term: string) {
    const t = term.trim().toLowerCase();
    return demoProductStore()
      .filter((p) => !t || p.title.toLowerCase().includes(t))
      .map(demoProductSummary);
  },
  async get(id: string) {
    const p = demoProductStore().find((x) => x.id === id);
    return p ? { ...structuredClone(p), collectionIds: demoCollectionIdsFor(id) } : null;
  },
  async save(before: AdminProductDetail | null, input: ProductInput): Promise<{ id: string } | { error: string }> {
    const store = demoProductStore();
    const id = before?.id ?? `gid://shopify/Product/${9100 + store.length + Math.floor(Math.random() * 1000)}`;
    const product: DemoProduct = {
      id,
      title: input.title,
      handle: before?.handle ?? input.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: input.descriptionChanged || !before ? input.description : before.description,
      status: input.status,
      vendor: input.vendor,
      productType: input.productType,
      tags: input.tags,
      images: input.images.map((img, i) => ({ ...img, id: img.id ?? `gid://shopify/MediaImage/${Date.now()}${i}` })),
      options: input.options,
      variants: input.variants.map((v) => ({ ...v, id: v.id ?? variantGid() })),
      collectionIds: input.collectionIds,
      published: input.published,
      updatedAt: new Date().toISOString(),
      createdAt: before?.createdAt ?? new Date().toISOString(),
    };
    const i = store.findIndex((x) => x.id === id);
    if (i >= 0) store[i] = product;
    else store.unshift(product);
    setDemoCollectionsFor(id, input.collectionIds);
    return { id };
  },
  async setPublished(id: string, published: boolean): Promise<{ ok: true } | { error: string }> {
    const p = demoProductStore().find((x) => x.id === id);
    if (!p) return { error: 'This product no longer exists.' };
    p.published = published;
    return { ok: true };
  },
  async remove(id: string): Promise<{ ok: true } | { error: string }> {
    g.__nomadicaDemoProductsV3 = demoProductStore().filter((p) => p.id !== id);
    return { ok: true };
  },
};
