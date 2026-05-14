import { getStore } from "@netlify/blobs";

export function getBlobStore(name: string) {
  const isLocal = process.env.NODE_ENV === "development";
  return getStore({
    name,
    ...(isLocal && {
      siteID: process.env.NETLIFY_PROJECT_ID!,
      token: process.env.NETLIFY_TOKEN!,
    }),
  });
}
