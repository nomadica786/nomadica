import { describe, expect, it } from 'vitest';
import { DEFAULT_BANNERS, getHomeBanners, getShopifyTravelVideos, youTubeId } from '@/lib/shopify/content';

describe('youTubeId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=8G61a19Kk5U', '8G61a19Kk5U'],
    ['https://youtu.be/8G61a19Kk5U?si=abc', '8G61a19Kk5U'],
    ['https://youtube.com/shorts/8G61a19Kk5U', '8G61a19Kk5U'],
    ['https://www.youtube.com/embed/8G61a19Kk5U', '8G61a19Kk5U'],
    ['8G61a19Kk5U', '8G61a19Kk5U'],
  ])('reads %s', (input, id) => expect(youTubeId(input)).toBe(id));

  it.each(['', 'not a link', 'https://vimeo.com/123', 'https://evil.com/watch?v=8G61a19Kk5U'])('rejects %s', (input) =>
    expect(youTubeId(input)).toBeNull(),
  );
});

describe('without a store configured', () => {
  it('uses the built-in banners', async () => {
    expect(await getHomeBanners()).toEqual(DEFAULT_BANNERS);
  });
  it('leaves the built-in video list in place', async () => {
    expect(await getShopifyTravelVideos()).toBeNull();
  });
});
