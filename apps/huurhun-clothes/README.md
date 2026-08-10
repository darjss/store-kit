# huurhun clothes

A private Store Kit demo for huurhun clothes. The storefront mixes school and street styling with a navy, off-white, collage-led visual system.

## Catalog

`data/catalog.seed.json` and `data/images/` contain the reviewed seed catalog and its source media. `data/catalog.review.json` records the catalog review.

## Demo limits

Checkout stays visible so the full shopping flow can be reviewed, but order submission and payment controls are disabled. No real payment credentials belong in this app.

## Ship

Provision this app's own Cloudflare resources before shipping it. From the workspace root:

```sh
vp run store:ship -- huurhun-clothes
```
