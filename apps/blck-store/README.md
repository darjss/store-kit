# BLCK STORE

A private Store Kit demo for BLCK STORE. It uses the shared commerce layer and Solid storefront islands with a custom basketball and streetwear presentation.

## Catalog

`data/catalog.seed.json` contains the reviewed demo catalog. Product images live in `data/images/catalog/` and come from BLCK STORE's public Instagram posts.

The listed prices are demo-only estimates because the source posts did not show a public price for each item.

## Demo safety

Checkout, order status, payment actions, and payment webhooks are blocked in this app. The Cloudflare resource IDs in `wrangler.jsonc` are placeholders. Provision isolated resources before any later deployment.
