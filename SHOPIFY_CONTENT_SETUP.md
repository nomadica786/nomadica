# Managing banners, videos and blog posts in Shopify

The site reads these from Shopify Admin, so no developer or redeploy is needed.
Changes show on the live site within about a minute.

---

## 1. Home page banners

### One-time setup

1. Shopify Admin → **Settings** → **Custom data** → **Metaobjects** → **Add definition**.
2. Name: `Banner`. Type: `banner` (must be exactly this).
3. Add these fields:

| Field name | Key | Type | What it's for |
|---|---|---|---|
| Title | `title` | Single line text | The banner's headline. Read aloud to blind visitors and used by Google. |
| Placement | `placement` | Single line text, **Choices**: `hero`, `mid_banner_1`, `mid_banner_2` | Where the banner shows (see below). |
| Desktop image | `desktop_image` | File (images) | Required. |
| Mobile image | `mobile_image` | File (images) | Optional portrait crop (4:5) for phones. |
| Link | `target_link` | Single line text | Where a click goes, e.g. `/shop` or `/collections/beach`. |
| Image description | `alt_text` | Single line text | Optional. What's in the photo. |
| Sort order | `sort_order` | Integer | Slide order: 1, 2, 3… |
| Active | `is_active` | True or false | Switch a banner off without deleting it. |

4. Under **Options** → **Access**, tick **Storefront**. **Without this the site can't see the banners.**
5. Save.

### Where each placement shows

| Placement | Position on the home page | Desktop image size |
|---|---|---|
| `hero` | Main slideshow at the top. Add as many as you like. | 2000 × 695 px |
| `mid_banner_1` | Wide banner after the first product rows (now: "Explore the world"). | 2000 × 923 px |
| `mid_banner_2` | Wide banner further down (now: "Shop all"). | 1536 × 454 px |

Mobile images: 1080 × 1350 px (4:5). On the slideshow, the mobile crop is used only when
**every** active hero slide has one.

### Adding or changing a banner

**Content** → **Metaobjects** → **Banner** → **Add entry**, fill in the fields, then **Save**.

Until a placement has at least one active banner, the site keeps showing the current
artwork for it, so you can replace one slot at a time.

---

## 2. Videos ("Travel inspiration" page)

### One-time setup

1. **Settings** → **Custom data** → **Metaobjects** → **Add definition**.
2. Name: `Travel video`. Type: `travel_video`.
3. Fields:

| Field name | Key | Type |
|---|---|---|
| Title | `title` | Single line text |
| YouTube link | `youtube_url` | URL (or single line text) |
| Channel name | `channel_name` | Single line text (e.g. `Nomadica`) |
| Sort order | `sort_order` | Integer |
| Active | `is_active` | True or false |

4. Tick **Storefront** access under **Options** → **Access**, then save.

### Adding a video

Upload the video to YouTube first. Then go to **Content** → **Metaobjects** → **Travel video** →
**Add entry** and paste the link. Normal, `youtu.be` and Shorts links all work.

As soon as one video is active, the page shows only your videos, in sort order, in place of
the current sample films.

---

## 3. Blog posts

* **Newest first:** posts are listed by published date, newest at the top.
* **Categories:** use **Tags** on the blog post, e.g. `Travel Tips` or `Destination Guide`.
  * The **first tag** is the label shown on the post's card.
  * Each tag in use becomes a filter button on the Journal page.
  * A post with no tags shows no label.
* Posts must be in the blog with the handle **`news`** (Shopify's default "News" blog).
