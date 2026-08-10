# CoolKicksUb

A private Mongolian storefront demo for CoolKicksUb. It reuses Store Kit commerce and Solid islands with a store-specific Astro interface.

## Catalog

`data/catalog.seed.json` and `data/images/` contain the reviewed CoolKicksUb catalog. `data/catalog.review.json` records the source review.

## Demo safety

Checkout is marked as a private demo. The interface does not submit orders or start payments, and the app stores no live payment secrets. `wrangler.jsonc` uses safe resource placeholders until the store ship task provisions isolated resources.
