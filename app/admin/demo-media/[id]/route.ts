import { demoStore, isDemo } from "@/lib/content/demo";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = (await isDemo()) ? demoStore().media.get(id) : undefined;
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Blob([file.bytes as BlobPart], { type: file.type }), {
    headers: { "Content-Type": file.type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
