import { getCloudflareContext } from "@opennextjs/cloudflare";

function getBucket(): R2Bucket {
  const { env } = getCloudflareContext();
  return env.MY_RESUME_V2_BUCKET;
}

export async function r2Get(key: string): Promise<R2ObjectBody | null> {
  return getBucket().get(key);
}

export async function r2Put(
  key: string,
  body: ReadableStream | ArrayBuffer | Blob | string,
  options?: R2PutOptions,
): Promise<R2Object> {
  return getBucket().put(key, body, options);
}

export async function r2Delete(key: string): Promise<void> {
  return getBucket().delete(key);
}

export async function r2List(options?: R2ListOptions): Promise<R2Objects> {
  return getBucket().list(options);
}

export async function r2Head(key: string): Promise<R2Object | null> {
  return getBucket().head(key);
}
