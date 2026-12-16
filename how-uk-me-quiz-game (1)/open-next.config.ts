import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// Optional: Enable R2 incremental caching if you add static/ISR routes later:
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  // All current pages and API routes are dynamic (`force-dynamic`) and read
  // live data from Neon/PostgreSQL via Drizzle ORM.
  // To enable R2 incremental caching later, create an R2 bucket, bind it as
  // `NEXT_INC_CACHE_R2_BUCKET` in `wrangler.jsonc`, and uncomment below:
  // incrementalCache: r2IncrementalCache,
});
