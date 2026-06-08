import { r2List } from "@/lib/r2-worker";
import { NextResponse } from "next/server";

/** GET /api/storage?prefix=documents/ — list objects in the bucket */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const prefix = searchParams.get("prefix") ?? undefined;
  const cursor = searchParams.get("cursor") ?? undefined;

  const result = await r2List({ prefix, cursor, include: ["httpMetadata"] });

  return NextResponse.json({
    objects: result.objects.map((o) => ({
      key: o.key,
      size: o.size,
      uploaded: o.uploaded,
      etag: o.etag,
    })),
    truncated: result.truncated,
    cursor: result.truncated ? result.cursor : undefined,
  });
}
