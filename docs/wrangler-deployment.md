# Deploying to Cloudflare Workers

## Prerequisites

- A [Cloudflare account](https://dash.cloudflare.com/sign-up)
- `wrangler` and `@opennextjs/cloudflare` installed as dev dependencies

---

## Step 1 — Authenticate with Cloudflare

```bash
pnpm wrangler login
```

---

## Step 2 — Create `wrangler.jsonc`

Create `wrangler.jsonc` at the project root:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "my-resume-v2",
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-06-01",
  "compatibility_flags": ["nodejs_compat"],
  "minify": true,
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS",
  },
  "vars": {
    "NEXTAUTH_URL": "https://your-domain.com",
  },
}
```

> `nodejs_compat` is required for Next.js, Neon, and bcryptjs.
> `minify: true` reduces bundle size to stay within Cloudflare's 3 MiB free-tier limit.

---

## Step 3 — Set secrets

Never put sensitive values in `vars`. Set them as Wrangler secrets instead:

```bash
pnpm wrangler secret put ADMIN_PASSWORD_HASH
pnpm wrangler secret put ADMIN_USERNAME
pnpm wrangler secret put AUTH_SECRET
pnpm wrangler secret put NETLIFY_DATABASE_URL_UNPOOLED
```

---

## Step 4 — Configure Prisma for Cloudflare Workers

Prisma 7 uses WebAssembly (`.wasm`), which Cloudflare blocks from dynamic runtime compilation. To fix this, you must explicitly tell Prisma to compile a static binary optimized for the `workerd` runtime engine.

Open `prisma/schema.prisma` and add `runtime = "workerd"` to your client generator block:

```prisma
generator client {
  provider        = "prisma-client-js"
  output          = "../src/generated/prisma"
  previewFeatures = ["driverAdapters"]
  runtime         = "workerd"         // 👈 Add this line
}
```

Then generate database assets again using `pnpm db:generate`

---

## Step 5 — Update `.gitignore`

Add the build output and Wrangler state directories:

```
.open-next/
.wrangler/
```

---

## Step 6 — Deploy

```bash
pnpm deploy
```

This runs `opennextjs-cloudflare build && opennextjs-cloudflare deploy`.

---

## Other useful commands

| Command                     | Description                                              |
| --------------------------- | -------------------------------------------------------- |
| `pnpm preview`              | Build and run locally via Wrangler dev server            |
| `pnpm cf:types`             | Generate TypeScript types from `wrangler.jsonc` bindings |
| `pnpm wrangler secret list` | View all secrets set for the Worker                      |
| `pnpm wrangler tail`        | Stream live logs from the deployed Worker                |

Here is the complete guide formatted cleanly inside a raw code block so you can copy and paste the markdown source text directly without any auto-rendering:

````markdown
# Deploying Next.js to Cloudflare Workers

A complete step-by-step guide to compiling, configuring, and deploying a full-stack Next.js 15 application (with Prisma, Neon, and tRPC) to Cloudflare Workers using OpenNext.

---

## Prerequisites

- An active [Cloudflare account](https://dash.cloudflare.com/sign-up)
- An existing Next.js project using `pnpm`

---

## Step 1 — Install Cloudflare Deployment Tools

Wrangler handles the deployment and infrastructure orchestration, while OpenNext acts as the compiler adapter that translates your Next.js application into an edge-compatible format.

Install them as development dependencies at your project root:

```bash
pnpm add -D wrangler @opennextjs/cloudflare
```
````

---

## Step 2 — Authenticate with Cloudflare

Log into your Cloudflare account via the CLI tool. This will open a secure verification window in your web browser:

```bash
pnpm wrangler login

```

---

## Step 3 — Create `wrangler.jsonc`

Create a configuration file named `wrangler.jsonc` at the absolute root of your project directory. This file instructs Wrangler where to look for your compiled build chunks and server script.

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "my-resume-v2",
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-06-01",
  "compatibility_flags": ["nodejs_compat"],
  "minify": true,
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS",
  },
  "vars": {
    "NEXTAUTH_URL": "[https://your-custom-domain.com](https://your-custom-domain.com)",
  },
}
```

> **Key Settings:**
>
> - `nodejs_compat`: Essential compatibility layer for framework APIs, Neon database sockets, and edge-safe utilities.
> - `minify: true`: Shrinks the final bundled server code down significantly to confidently clear Cloudflare's strict 3 MiB free-tier compressed limit.

---

## Step 4 — Declare Environment Secrets

Never place private strings (like database passwords or encryption keys) into the plain-text `vars` object. Upload them safely to Cloudflare's encrypted storage vault instead:

```bash
pnpm wrangler secret put ADMIN_PASSWORD_HASH
pnpm wrangler secret put ADMIN_USERNAME
pnpm wrangler secret put AUTH_SECRET
pnpm wrangler secret put DATABASE_URL

```

> ⚠️ **Next.js Production Note:** Standard `.env` or `.env.local` files are completely ignored by Cloudflare Workers in production. Ensure any non-sensitive configuration keys are placed in `vars`, and all sensitive values are set using `wrangler secret put`.

---

## Step 5 — Configure Prisma for the Edge Runtime

Prisma 7 introduces high-performance WebAssembly (`.wasm`) processing, which Cloudflare blocks from compiling dynamically at runtime for security reasons.

To bypass this and drop your final zipped deployment bundle size down by over **500 KiB**, you must tell Prisma to use pre-compiled static assets target-optimized for the `workerd` engine.

1. Open your `prisma/schema.prisma` file and add `runtime = "workerd"` to your client generator block:

```prisma
generator client {
  provider        = "prisma-client-js"
  output          = "../src/generated/prisma"
  previewFeatures = ["driverAdapters"]
  runtime         = "workerd"         // 👈 Essential for Cloudflare compatibility
}

```

2. Re-compile your static Prisma types and asset clients locally:

```bash
pnpm db:generate

```

---

## Step 6 — Link Pipeline Scripts in `package.json`

Open your project's `package.json` file and map the execution binaries into your local script manager shortcuts:

```json
"scripts": {
  "dev": "next dev --turbopack",
  "prebuild": "prisma generate",
  "build": "next build --turbopack",
  "start": "next start",
  "lint": "eslint",
  "db:generate": "prisma generate",
  "db:push": "prisma db push",
  "cf:types": "wrangler types",
  "preview": "opennextjs-cloudflare build && opennextjs-cloudflare preview",
  "deploy": "opennextjs-cloudflare build && opennextjs-cloudflare deploy"
}

```

---

## Step 7 — Update `.gitignore`

Both OpenNext and Wrangler use hidden workspace folders to compile server assets and save temporary development emulator logs. Ensure these directories are ignored by Git:

```text
.open-next/
.wrangler/

```

---

## Step 8 — Build and Deploy Live

Execute the combined pipeline script. This command uses OpenNext to trigger a native Next.js compilation, restructures the code into worker modules, and sends the assets up to the edge network:

```bash
pnpm deploy

```

Once the terminal upload processes conclude, your application will go live immediately on your customized edge URL!

---

## Useful Operations Commands

| Command                     | Operational Purpose                                                                                              |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `pnpm preview`              | Compile your application and preview it inside a local Cloudflare emulator environment (`localhost:8787`).       |
| `pnpm cf:types`             | Generate type definitions from your `wrangler.jsonc` assets and storage bindings for absolute TypeScript safety. |
| `pnpm wrangler tail`        | Stream real-time console logs from your live production Worker directly to your terminal window.                 |
| `pnpm wrangler secret list` | List the names and encryption checksums of all hidden environment variables current bound to the app.            |

```

```
