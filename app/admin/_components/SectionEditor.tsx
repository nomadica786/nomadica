"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NEW_SECTION_DATA, SECTION_INFO, parseSectionData, type SectionData, type SectionType } from "@/lib/content/sections";
import { listCollectionOptions, saveSection } from "../actions";
import { Alert, Box, Button, FormControlLabel, IconButton, List, ListItem, ListItemText, Paper, Stack, Switch, Tooltip, Typography } from "@mui/material";
import { ArrowDown, ArrowLeft, ArrowUp, X } from "lucide-react";
import { ImageField, LinkField, Repeater, Row, SelectField, TextField } from "./fields";
import { PageHeader } from "./PageHeader";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const ALT_HELP = "Describe the picture for people who can't see it, e.g. “Three T-shirts at a riverside campsite”.";

function HeroForm({ d, set }: { d: SectionData<"hero_slider">; set: (d: SectionData<"hero_slider">) => void }) {
  return (
    <Repeater
      label="Slide"
      items={d.slides}
      max={8}
      make={() => ({ image: "", mobileImage: "", alt: "", title: "", href: "/shop" })}
      onChange={(slides) => set({ ...d, slides })}
      render={(s, up) => (
        <>
          <ImageField label="Image (computer)" value={s.image} onChange={(image) => up({ image })} help="Wide image, about 2000 × 695 pixels." />
          <ImageField label="Image (phone)" optional value={s.mobileImage ?? ""} onChange={(mobileImage) => up({ mobileImage })} help="Optional. A tall crop, about 1080 × 1350. Add one for every slide or none." />
          <TextField label="Picture description" value={s.alt} onChange={(alt) => up({ alt })} help={ALT_HELP} />
          <Row>
            <TextField label="Slide title" value={s.title} onChange={(title) => up({ title })} help="Read out by screen readers; not printed on the image." />
            <LinkField value={s.href} onChange={(href) => up({ href })} />
          </Row>
        </>
      )}
    />
  );
}

function BannerForm({ d, set }: { d: SectionData<"image_banner">; set: (d: SectionData<"image_banner">) => void }) {
  return (
    <>
      <ImageField label="Image (computer)" value={d.image} onChange={(image) => set({ ...d, image })} />
      <ImageField label="Image (phone)" optional value={d.mobileImage ?? ""} onChange={(mobileImage) => set({ ...d, mobileImage })} help="Optional. A tall crop, about 1080 × 1350." />
      <Row>
        <TextField label="Banner title" required value={d.label} onChange={(label) => set({ ...d, label })} help="What the banner says or where it goes, e.g. “Shop the beach collection”." />
        <LinkField value={d.href} onChange={(href) => set({ ...d, href })} />
      </Row>
      <TextField label="Picture description" value={d.alt} onChange={(alt) => set({ ...d, alt })} help={`${ALT_HELP} Leave empty if the banner title already says it.`} />
      <SelectField
        label="Shape"
        value={d.aspect}
        onChange={(aspect) => set({ ...d, aspect })}
        options={[
          { value: "wide", label: "Tall (2000 × 923)" },
          { value: "hero", label: "Wide (2000 × 695)" },
          { value: "strip", label: "Strip (1536 × 454)" },
        ]}
        help="Upload an image in the same proportions so nothing important is cropped."
      />
    </>
  );
}

function GridForm({ d, set }: { d: SectionData<"image_grid">; set: (d: SectionData<"image_grid">) => void }) {
  return (
    <>
      <TextField label="Heading" value={d.title} onChange={(title) => set({ ...d, title })} help="Optional, shown above the images." />
      <Repeater
        label="Image"
        items={d.tiles}
        min={2}
        max={4}
        make={() => ({ image: "", alt: "", caption: "", href: "/shop" })}
        onChange={(tiles) => set({ ...d, tiles })}
        render={(t, up) => (
          <>
            <ImageField label="Image" value={t.image} onChange={(image) => up({ image })} help="Portrait, about 1080 × 1350." />
            <TextField label="Picture description" value={t.alt} onChange={(alt) => up({ alt })} help={ALT_HELP} />
            <Row>
              <TextField label="Caption" value={t.caption} onChange={(caption) => up({ caption })} help="Optional, shown under the image." />
              <LinkField value={t.href} onChange={(href) => up({ href })} />
            </Row>
          </>
        )}
      />
    </>
  );
}

type CollectionOption = { handle: string; title: string };

/** Collections for the pickers: from the Shopify admin connection, else the public store list. */
function useCollectionOptions(): CollectionOption[] {
  const [collections, setCollections] = useState<CollectionOption[]>([]);
  useEffect(() => {
    let live = true;
    (async () => {
      const fromAdmin = await listCollectionOptions().catch(() => null);
      if (fromAdmin) {
        if (live) setCollections(fromAdmin);
        return;
      }
      const j = await fetch("/api/collections").then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (live) setCollections((j?.collections?.edges ?? []).map((e: Any) => ({ handle: e.node.handle, title: e.node.title })));
    })();
    return () => {
      live = false;
    };
  }, []);
  return collections;
}

function CollectionsForm({ d, set }: { d: SectionData<"collections_grid">; set: (d: SectionData<"collections_grid">) => void }) {
  const collections = useCollectionOptions();
  const handles = d.handles ?? [];
  const titleOf = (h: string) => collections.find((c) => c.handle === h)?.title ?? h;
  const move = (i: number, by: number) => {
    const next = [...handles];
    const [it] = next.splice(i, 1);
    next.splice(i + by, 0, it);
    set({ ...d, handles: next });
  };
  const available = collections.filter((c) => !handles.includes(c.handle));
  return (
    <>
      <TextField label="Heading" value={d.title ?? ""} onChange={(title) => set({ ...d, title })} placeholder="Discover by Collections" help="Leave empty for “Discover by Collections”." />
      <ImageField label="Background image" optional value={d.backgroundImage ?? ""} onChange={(backgroundImage) => set({ ...d, backgroundImage })} help="Leave empty for the world map. A light, calm photo works best behind the cards." />
      <Box>
        <Typography sx={{ fontWeight: 600, fontSize: 14, mb: 0.5 }}>Collections to show</Typography>
        <Typography color="text.secondary" sx={{ fontSize: 13, mb: 1.5 }}>
          {handles.length
            ? "Shown in this order. Add and edit collections themselves on the Collections page."
            : "None chosen: every collection shows, in the usual order. Choose some to pick which ones and their order."}
        </Typography>
        {handles.length > 0 && (
          <Paper variant="outlined" sx={{ mb: 1.5 }}>
            <List dense disablePadding>
              {handles.map((h, i) => (
                <ListItem
                  key={h}
                  divider
                  secondaryAction={
                    <Stack direction="row">
                      <Tooltip title="Move up"><span><IconButton aria-label={`Move ${titleOf(h)} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></IconButton></span></Tooltip>
                      <Tooltip title="Move down"><span><IconButton aria-label={`Move ${titleOf(h)} down`} disabled={i === handles.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></IconButton></span></Tooltip>
                      <Tooltip title="Remove"><IconButton aria-label={`Remove ${titleOf(h)}`} onClick={() => set({ ...d, handles: handles.filter((x) => x !== h) })}><X size={18} /></IconButton></Tooltip>
                    </Stack>
                  }
                >
                  <ListItemText primary={`${i + 1}. ${titleOf(h)}`} sx={{ pr: 16 }} />
                </ListItem>
              ))}
            </List>
          </Paper>
        )}
        {available.length > 0 && handles.length < 20 && (
          <SelectField
            label="Add a collection"
            value=""
            onChange={(h) => h && set({ ...d, handles: [...handles, h] })}
            options={[{ value: "", label: "Choose a collection to add" }, ...available.map((c) => ({ value: c.handle, label: c.title }))]}
          />
        )}
        {handles.length > 0 && (
          <Button onClick={() => set({ ...d, handles: [] })} sx={{ mt: 1 }}>Show all collections instead</Button>
        )}
      </Box>
    </>
  );
}

function ProductRowForm({ d, set }: { d: SectionData<"product_row">; set: (d: SectionData<"product_row">) => void }) {
  const collections = useCollectionOptions();
  const usesSlot = d.source === "collection" && !d.collectionHandle;
  return (
    <>
      <SelectField
        label="Products to show"
        value={d.source}
        onChange={(source) => set({ ...d, source })}
        options={[
          { value: "new", label: "New arrivals (newest 8)" },
          { value: "best", label: "Best sellers" },
          { value: "collection", label: "A collection from Shopify" },
        ]}
      />
      {d.source === "collection" && (
        <SelectField
          label="Collection"
          value={d.collectionHandle || ""}
          onChange={(collectionHandle) => set({ ...d, collectionHandle, collectionSlot: collectionHandle ? undefined : d.collectionSlot ?? 0 })}
          options={[
            ...(usesSlot ? [{ value: "", label: `Automatic (collection no. ${(d.collectionSlot ?? 0) + 1} in the usual order)` }] : [{ value: "", label: "Choose a collection" }]),
            ...collections.map((c) => ({ value: c.handle, label: c.title })),
          ]}
          help="Collections are created in Shopify Admin > Products > Collections."
        />
      )}
      <TextField
        label="Title"
        value={d.title ?? ""}
        onChange={(title) => set({ ...d, title })}
        help={d.source === "collection" ? "Leave empty to use the collection's name from Shopify." : undefined}
      />
      <SelectField
        label="Background"
        value={d.background}
        onChange={(background) => set({ ...d, background })}
        options={[
          { value: "sand", label: "Light sand" },
          { value: "white", label: "White" },
          { value: "image", label: "Image" },
        ]}
      />
      {d.background === "image" && (
        <ImageField label="Background image" value={d.backgroundImage ?? ""} onChange={(backgroundImage) => set({ ...d, backgroundImage })} />
      )}
    </>
  );
}

function TextForm({ d, set }: { d: SectionData<"text_block">; set: (d: SectionData<"text_block">) => void }) {
  return (
    <>
      <TextField label="Heading" required value={d.heading} onChange={(heading) => set({ ...d, heading })} />
      <TextField label="Text" multiline value={d.body} onChange={(body) => set({ ...d, body })} help="Leave an empty line between paragraphs." />
      <Row>
        <TextField label="Button text" value={d.buttonText} onChange={(buttonText) => set({ ...d, buttonText })} help="Optional. Leave empty for no button." />
        <LinkField label="Button link" value={d.buttonHref} onChange={(buttonHref) => set({ ...d, buttonHref })} />
      </Row>
      <SelectField label="Alignment" value={d.align} onChange={(align) => set({ ...d, align })} options={[{ value: "center", label: "Centre" }, { value: "left", label: "Left" }]} />
    </>
  );
}

function VideoForm({ d, set }: { d: SectionData<"video_row">; set: (d: SectionData<"video_row">) => void }) {
  return (
    <>
      <TextField label="Heading" required value={d.title} onChange={(title) => set({ ...d, title })} />
      <Repeater
        label="Video"
        items={d.videos}
        max={8}
        make={() => ({ url: "", title: "" })}
        onChange={(videos) => set({ ...d, videos })}
        render={(v, up) => (
          <Row>
            <TextField label="YouTube link" value={v.url} onChange={(url) => up({ url })} placeholder="https://youtube.com/shorts/…" help="A video, Short or youtu.be link." />
            <TextField label="Caption" value={v.title} onChange={(title) => up({ title })} help="Optional." />
          </Row>
        )}
      />
    </>
  );
}

export function SectionEditor({ id, type, initialData, initialActive }: { id: string; type: SectionType; initialData: unknown; initialActive: boolean }) {
  const router = useRouter();
  // Rows made by older versions may miss fields; fill them from the empty template.
  const [data, setData] = useState<Any>({ ...(NEW_SECTION_DATA[type] as object), ...(initialData as object) });
  const [active, setActive] = useState(initialActive);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const info = SECTION_INFO[type];

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (active) {
      // Check before sending so staff see what's missing straight away.
      const check = parseSectionData(type, data);
      if (!check.ok) return setMessage({ kind: "err", text: check.error });
    }
    startTransition(async () => {
      const r = await saveSection(id, data, active);
      if (r.ok) {
        setMessage({ kind: "ok", text: r.message ?? "Saved." });
        router.refresh();
      } else setMessage({ kind: "err", text: r.error });
    });
  }

  const forms: Partial<Record<SectionType, React.ReactNode>> = {
    hero_slider: <HeroForm d={data} set={setData} />,
    image_banner: <BannerForm d={data} set={setData} />,
    image_grid: <GridForm d={data} set={setData} />,
    product_row: <ProductRowForm d={data} set={setData} />,
    collections_grid: <CollectionsForm d={data} set={setData} />,
    text_block: <TextForm d={data} set={setData} />,
    video_row: <VideoForm d={data} set={setData} />,
  };

  return (
    <Box component="form" onSubmit={save} noValidate>
      <PageHeader
        title={info.label}
        subtitle={info.help}
        back={<Button component={Link} href="/admin/home-page" startIcon={<ArrowLeft size={16} aria-hidden="true" />} sx={{ ml: -1, mb: 1 }}>Home page</Button>}
      />
      <Paper sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3}>
          {forms[type] ?? <Typography color="text.secondary">This section has nothing to edit. You can show, hide or move it from the list.</Typography>}
          <FormControlLabel
            control={<Switch checked={active} onChange={(e) => setActive(e.target.checked)} />}
            label="Show this section on the website"
          />
        </Stack>
      </Paper>
      <Box
        sx={{
          position: "sticky", bottom: 0, mt: 2, pt: 2, pb: 2,
          background: (t) => `linear-gradient(transparent, ${t.palette.background.default} 30%)`,
        }}
      >
        {message && <Alert severity={message.kind === "ok" ? "success" : "error"} role="status" sx={{ mb: 1.5 }}>{message.text}</Alert>}
        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained" size="large" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
          <Button component={Link} href="/admin/home-page" variant="outlined" size="large">Back to list</Button>
        </Stack>
      </Box>
    </Box>
  );
}
