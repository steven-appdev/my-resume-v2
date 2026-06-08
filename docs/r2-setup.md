# Cloudflare R2 Setup

## Prerequisites

- App deployed via Cloudflare Workers (`pnpm deploy`)
- Wrangler authenticated (`pnpm wrangler login`)

---

## 1. Create the bucket

**Production:**

```bash
pnpm wrangler r2 bucket create my-resume-v2-bucket
```

**Local preview** (separate bucket, data not shared with production):

```bash
pnpm wrangler r2 bucket create my-bucket-local
```

---

## 2. Wire up the binding in `wrangler.jsonc`

```jsonc
"r2_buckets": [
  {
    "binding": "MY_RESUME_V2_BUCKET",       // name used in code
    "bucket_name": "my-resume-v2-bucket",   // production bucket
    "preview_bucket_name": "my-bucket-local" // used by pnpm preview
  }
]
```

---

## 3. Generate TypeScript types

Run this whenever `wrangler.jsonc` bindings change:

```bash
pnpm cf:types
# expands to: wrangler types --env-interface CloudflareEnv
```

This regenerates `worker-configuration.d.ts`, which provides types for
`R2Bucket`, `R2Object`, `R2ObjectBody`, etc.

---

## 4. Helper functions (`src/lib/r2-worker.ts`)

```ts
import { r2Get, r2Put, r2Delete, r2List, r2Head } from "@/lib/r2-worker";

// Fetch a file
const object = await r2Get("documents/cv.pdf");

// Upload a file (body must be ArrayBuffer, not ReadableStream)
await r2Put("documents/cv.pdf", buffer, {
  httpMetadata: { contentType: "application/pdf" },
});

// Delete a file
await r2Delete("documents/cv.pdf");

// List files under a prefix
const { objects, truncated, cursor } = await r2List({ prefix: "documents/" });

// Get metadata without downloading
const meta = await r2Head("documents/cv.pdf");
```

> These only work server-side (Server Components, tRPC routers, Route Handlers).
> `getCloudflareContext()` is not available in `next dev` — use `pnpm preview` to test.

---

## 5. API endpoints

| Method   | URL                                                    | Auth          | Description                        |
| -------- | ------------------------------------------------------ | ------------- | ---------------------------------- |
| `GET`    | `/api/storage?prefix=documents/`                       | Public        | List objects                       |
| `GET`    | `/api/storage/documents/file.pdf`                      | Public        | Stream/serve a file                |
| `GET`    | `/api/storage/documents/file.pdf?download=1`           | Public        | Force download (original filename) |
| `GET`    | `/api/storage/documents/file.pdf?download=My-File.pdf` | Public        | Force download (custom filename)   |
| `PUT`    | `/api/storage/documents/file.pdf`                      | Admin session | Upload a file                      |
| `DELETE` | `/api/storage/documents/file.pdf`                      | Admin session | Delete a file                      |

**List response:**

```json
{
  "objects": [
    {
      "key": "documents/cv.pdf",
      "size": 12345,
      "uploaded": "...",
      "etag": "..."
    }
  ],
  "truncated": false,
  "cursor": null
}
```

If `truncated: true`, pass `?cursor=<value>` to get the next page.

---

## 6. R2 key conventions

R2 has no real folders — the key is just a string. Use `/` as a separator:

```
documents/cv.pdf
images/profile.jpg
projects/thumbnails/my-app.png
```

Use `r2List({ prefix: "images/" })` to list everything under a logical folder.

---

## 7. Uploading files (admin UI or curl)

**Via Cloudflare dashboard:** R2 → `my-resume-v2-bucket` → Upload

**Via curl** (requires active admin session cookie in production):

```bash
curl -X PUT https://steven.the-clanker.com/api/storage/documents/file.pdf \
  -H "Content-Type: application/pdf" \
  --data-binary @file.pdf \
  -b "your-session-cookie"
```

---

## 8. After adding new bindings

1. Add the binding to `wrangler.jsonc`
2. Run `pnpm cf:types` to regenerate types
3. Access via `getCloudflareContext().env.YOUR_BINDING_NAME` in server code
