import { Alert } from "@mui/material";
import { createUserClient } from "@/lib/content/supabase-server";
import { demoStore, isDemo } from "@/lib/content/demo";
import { SectionList, type ListedSection } from "../../_components/SectionList";
import { PageHeader } from "../../_components/PageHeader";

async function loadSections() {
  if (await isDemo()) return { data: structuredClone(demoStore().sections), error: null };
  const db = await createUserClient();
  return db
    .from("sections")
    .select("id, type, position, is_active, data, updated_at")
    .eq("page", "home")
    .order("position", { ascending: true });
}

export default async function HomePageSections({ searchParams }: { searchParams: Promise<{ missing?: string }> }) {
  const { missing } = await searchParams;
  const { data, error } = await loadSections();

  return (
    <>
      <PageHeader title="Home page" subtitle="Sections appear on the website from top to bottom. Drag to change the order." />
      {missing && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          That section no longer exists (it may have been deleted). Here is the current list.
        </Alert>
      )}
      {error
        ? <Alert severity="error">Couldn&apos;t load the sections. Reload the page to try again.</Alert>
        : <SectionList initial={(data ?? []) as ListedSection[]} />}
    </>
  );
}
