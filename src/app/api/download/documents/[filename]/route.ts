import { getBlobStore } from "@/lib/blob-store";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  const store = getBlobStore("documents");
  const { data, metadata } = await store.getWithMetadata(filename, {
    type: "arrayBuffer",
  });

  if (!data) {
    return new Response("File not found", { status: 404 });
  }

  return new Response(data, {
    headers: {
      "Content-Type":
        (metadata?.contentType as string) || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
