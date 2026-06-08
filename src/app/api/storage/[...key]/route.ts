import { auth } from "@/auth";
import { r2Delete, r2Get, r2Put } from "@/lib/r2-worker";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ key: string[] }> };

function toKey(segments: string[]): string {
  return segments.join("/");
}

/** GET /api/storage/[...key] — stream object back to caller */
export async function GET(_req: Request, { params }: RouteContext) {
  const { key } = await params;
  const object = await r2Get(toKey(key));
  if (!object) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);

  return new Response(object.body, { headers });
}

/** PUT /api/storage/[...key] — upload a file (admin only) */
export async function PUT(req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { key } = await params;
  const contentType =
    req.headers.get("content-type") ?? "application/octet-stream";

  if (!req.body) {
    return NextResponse.json({ error: "Empty body" }, { status: 400 });
  }

  const buffer = await req.arrayBuffer();
  await r2Put(toKey(key), buffer, {
    httpMetadata: { contentType },
  });

  return NextResponse.json({ key: toKey(key) }, { status: 201 });
}

/** DELETE /api/storage/[...key] — remove an object (admin only) */
export async function DELETE(_req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { key } = await params;
  await r2Delete(toKey(key));

  return new Response(null, { status: 204 });
}
