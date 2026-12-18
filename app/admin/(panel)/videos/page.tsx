import { Alert } from "@mui/material";
import { createUserClient } from "@/lib/content/supabase-server";
import { demoStore, isDemo } from "@/lib/content/demo";
import { VideoManager, type VideoRow } from "../../_components/VideoManager";
import { PageHeader } from "../../_components/PageHeader";

async function loadVideos() {
  if (await isDemo()) return { data: structuredClone(demoStore().videos), error: null };
  const db = await createUserClient();
  return db
    .from("travel_videos")
    .select("id, title, youtube_url, channel_name, is_active")
    .order("position", { ascending: true });
}

export default async function VideosPage() {
  const { data, error } = await loadVideos();
  return (
    <>
      <PageHeader
        title="Travel videos"
        subtitle={'The videos on the "Watch travel shorts" page, in this order. While this list is empty the page shows its built-in selection.'}
      />
      {error
        ? <Alert severity="error">Couldn&apos;t load the videos. Reload the page to try again.</Alert>
        : <VideoManager initial={(data ?? []) as VideoRow[]} />}
    </>
  );
}
