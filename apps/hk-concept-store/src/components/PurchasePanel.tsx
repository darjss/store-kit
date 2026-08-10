/* oxlint-disable tailwindcss/no-unknown-classes */
import { formatMnt } from '@store-kit/storefront/format'
import { ProductPurchase } from '@store-kit/storefront/purchase'
import type {
  ProductPurchaseSelection,
  PurchaseAnnouncement,
  PurchasableProduct,
} from '@store-kit/storefront/purchase'
import { Button, ButtonGroup, cn } from '@store-kit/ui'
import { For, Show } from 'solid-js'

import { ProductImage } from './ProductImage'

export type PurchaseVariant = PurchasableProduct['variants'][number]

export type PurchasePanelProduct = Omit<PurchasableProduct, 'variants'> & {
  variants: (PurchaseVariant & { compareAtPriceMnt?: number | null })[]
}

const optionLabels: Record<string, string> = {
  Size: 'Размер',
  Color: 'Өнгө',
  Colorway: 'Өнгө',
}

const stockNote = (stockQuantity: number) => {
  if (stockQuantity === 0) return 'Дууссан'
  if (stockQuantity <= 3) return `Сүүлийн ${stockQuantity}`
  return 'Бэлэн сонголт'
}

const compareSavings = (price: number, compareAt?: number | null) =>
  compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0

const announcementText = (announcement: PurchaseAnnouncement | undefined) => {
  if (!announcement) return ''
  if (announcement.type === 'quantity-clamped') {
    return `Хамгийн ихдээ ${announcement.maximum} ширхэг захиална.`
  }
  return `${announcement.productName} сагсанд нэмэгдлээ.`
}

function OptionGroup(props: {
  selection: () => ProductPurchaseSelection
  variants: PurchasePanelProduct['variants']
  optionKey: string
}) {
  const values = () => {
    const seen = new Set<string>()
    for (const variant of props.variants) {
      const value = variant.options[props.optionKey]
      if (value) seen.add(value)
    }
    return [...seen]
  }

  const pick = (value: string) => {
    const current = props.selection().selectedVariant
    const matchesOtherOptions = (variant: PurchasePanelProduct['variants'][number]) =>
      Object.keys(variant.options).every(
        key => key === props.optionKey || !current || variant.options[key] === current.options[key],
      )
    const preferred =
      props.variants.find(
        variant =>
          variant.options[props.optionKey] === value &&
          matchesOtherOptions(variant) &&
          variant.stockQuantity > 0,
      ) ??
      props.variants.find(
        variant => variant.options[props.optionKey] === value && matchesOtherOptions(variant),
      ) ??
      props.variants.find(variant => variant.options[props.optionKey] === value)
    if (preferred) props.selection().selectVariant(preferred.id)
  }

  return (
    <fieldset class="border-0 p-0">
      <legend class="text-sm font-black">
        {optionLabels[props.optionKey] ?? props.optionKey}
        <span class="ml-2 font-semibold text-muted">
          {props.selection().selectedVariant?.options[props.optionKey]}
        </span>
      </legend>
      <div class="mt-2 flex flex-wrap gap-2">
        <For each={values()}>
          {value => {
            const available = () =>
              props.variants.some(
                variant => variant.options[props.optionKey] === value && variant.stockQuantity > 0,
              )
            const chosen = () =>
              props.selection().selectedVariant?.options[props.optionKey] === value
            return (
              <button
                type="button"
                class={cn(
                  'border-ink min-h-11 border-2 px-4 text-sm font-extrabold transition-colors',
                  chosen() ? 'bg-accent text-on-accent' : 'bg-panel hover:bg-lime',
                  !available() && 'text-muted line-through opacity-55',
                )}
                disabled={!available()}
                aria-pressed={chosen()}
                onClick={() => pick(value)}
              >
                {value}
              </button>
            )
          }}
        </For>
      </div>
    </fieldset>
  )
}

export function PurchasePanel(props: { product: PurchasePanelProduct }) {
  const optionKeys = (() => {
    const keys = new Set<string>()
    for (const variant of props.product.variants) {
      for (const key of Object.keys(variant.options)) keys.add(key)
    }
    return [...keys]
  })()

  return (
    <ProductPurchase.Root product={props.product}>
      <ProductPurchase.Selection>
        {selection => {
          const variant = () => selection().selectedVariant
          const compareAtOf = () =>
            props.product.variants.find(item => item.id === variant()?.id)?.compareAtPriceMnt
          const stock = () => variant()?.stockQuantity ?? 0
          const savings = () => (variant() ? compareSavings(variant()!.priceMnt, compareAtOf()) : 0)

          return (
            <section class="grid gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-12" aria-label="Барааны сонголт">
              <div>
                <div class="bg-panel border-ink street-shadow-pink overflow-hidden border-2">
                  <Show when={selection().selectedImage}>
                    {image => (
                      <ProductImage
                        class="aspect-4/5 w-full object-cover"
                        image={image()}
                        layout="detail"
                        priority
                      />
                    )}
                  </Show>
                </div>
                <Show when={props.product.images.length > 1}>
                  <div class="mt-4 grid grid-cols-5 gap-2">
                    <For each={props.product.images}>
                      {image => (
                        <button
                          type="button"
                          class={cn(
                            'bg-panel border-ink overflow-hidden border-2 transition-transform hover:-translate-y-0.5',
                            selection().selectedImage?.id === image.id && 'bg-lime border-4',
                          )}
                          aria-label={`${props.product.name} зургийг солих`}
                          aria-pressed={selection().selectedImage?.id === image.id}
                          onClick={() => selection().selectImage(image.id)}
                        >
                          <ProductImage class="aspect-4/5 w-full object-cover" image={image} layout="thumbnail" />
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              <div class="md:sticky md:top-28 md:self-start">
                <span class="bg-lime border-ink inline-flex border-2 px-3 py-1.5 text-xs font-black">HK PICK</span>
                <h1 class="mt-5 mb-0 text-3xl leading-[1.05] font-black tracking-[-0.035em] wrap-break-word md:text-5xl">
                  {props.product.name}
                </h1>
                <div class="border-ink mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y-2 py-4">
                  <strong class="font-number text-2xl md:text-3xl">{formatMnt(variant()?.priceMnt ?? 0)}</strong>
                  <Show when={savings() > 0 && compareAtOf() != null}>
                    <s class="font-number text-lg text-muted">{formatMnt(compareAtOf() ?? 0)}</s>
                    <span class="bg-accent text-on-accent px-2 py-1 text-xs font-black">−{savings()}%</span>
                  </Show>
                  <span class={cn('ml-auto text-sm font-black', stock() === 0 ? 'text-muted' : stock() <= 3 ? 'text-accent' : 'text-ink')}>
                    {stockNote(stock())}
                  </span>
                </div>

                <div class="mt-7 space-y-6">
                  <For each={optionKeys}>
                    {key => <OptionGroup selection={selection} variants={props.product.variants} optionKey={key} />}
                  </For>

                  <fieldset class="border-0 p-0">
                    <legend class="text-sm font-black">Тоо ширхэг</legend>
                    <div class="mt-2 flex flex-wrap items-center gap-3">
                      <ButtonGroup class="border-ink border-2" aria-label="Тоо ширхэг">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-lg"
                          class="min-h-11 min-w-11 rounded-none border-0 font-black shadow-none hover:bg-lime"
                          disabled={selection().quantity <= 1 || stock() === 0}
                          onClick={() => selection().decrementQuantity()}
                          aria-label="Тоог нэгээр хасах"
                        >
                          −
                        </Button>
                        <output class="font-number grid min-w-11 place-items-center border-x-2 border-ink text-center font-black">
                          {selection().quantity}
                        </output>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-lg"
                          class="min-h-11 min-w-11 rounded-none border-0 font-black shadow-none hover:bg-lime"
                          disabled={selection().quantity >= selection().maximumQuantity || stock() === 0}
                          onClick={() => selection().incrementQuantity()}
                          aria-label="Тоог нэгээр нэмэх"
                        >
                          +
                        </Button>
                      </ButtonGroup>
                      <span class="text-sm font-semibold text-muted">Нэг захиалгад {selection().maximumQuantity}-аас ихгүй</span>
                    </div>
                  </fieldset>

                  <Button
                    type="button"
                    class="bg-accent text-on-accent hover:bg-lime border-ink min-h-14 w-full rounded-none border-2 px-6 text-base font-black shadow-none disabled:bg-panel disabled:text-muted max-md:fixed max-md:right-4 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom))] max-md:left-4 max-md:z-30 max-md:w-auto"
                    disabled={stock() === 0 || !variant()}
                    onClick={() => selection().addToCart()}
                  >
                    {stock() === 0 ? 'Дууссан' : 'Сагсанд нэмэх →'}
                  </Button>
                  <p class="bg-pink-soft border-ink m-0 border-2 p-3 text-sm font-bold">
                    Хувийн демо: сагс ажиллана, харин захиалга болон төлбөр үүсэхгүй.
                  </p>
                </div>

                <ProductPurchase.Announcement>
                  {announcement => <p class="sr-only" aria-live="polite">{announcementText(announcement())}</p>}
                </ProductPurchase.Announcement>
              </div>
            </section>
          )
        }}
      </ProductPurchase.Selection>
    </ProductPurchase.Root>
  )
}
