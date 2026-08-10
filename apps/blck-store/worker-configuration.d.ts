/* eslint-disable */
// Generated shape kept in source for Cloudflare binding types. Re-run `wrangler types` after provisioning.
declare namespace Cloudflare {
  interface Env {
    ASSETS: Fetcher;
    DB: D1Database;
    CACHE: KVNamespace;
    AUTH_KV: KVNamespace;
    SESSION: KVNamespace;
    MEDIA: R2Bucket;
    IMAGES: ImagesBinding;
    DEPLOYMENT_ENV: "development";
    PUBLIC_APP_URL: "https://blck-store.storekit.darjs.dev";
    PUBLIC_MEDIA_BASE_URL: "https://blck-store.storekitcdn.darjs.dev/";
    QPAY_BASE_URL: "https://merchant.qpay.mn";
  }
}
interface CloudflareEnv extends Cloudflare.Env {}
