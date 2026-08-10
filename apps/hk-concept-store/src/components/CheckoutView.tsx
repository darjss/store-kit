/* oxlint-disable tailwindcss/no-unknown-classes */
import { cartItems } from '@store-kit/storefront/cart/store'
import { formatMnt } from '@store-kit/storefront/format'
import { For, Show, createSignal, onMount } from 'solid-js'

import { ProductImage } from './ProductImage'

const subtotal = () =>
  cartItems().reduce((sum, item) => sum + item.unitPriceMnt * item.quantity, 0)

function PrivateDemoCheckout() {
  return (
    <>
      <Show when={cartItems().length === 0}>
        <section class="bg-panel border-ink grid min-h-[55vh] place-content-center border-2 p-8 text-center">
          <span class="bg-lime border-ink mx-auto border-2 px-3 py-2 text-xs font-black">ХУВИЙН ДЕМО</span>
          <h1 class="mt-6 mb-0 text-4xl font-black tracking-[-0.04em]">Сагс хоосон байна.</h1>
          <p class="text-muted mt-3 mb-6 font-semibold">Бараа сонгоод демо захиалгын дүнгээ хараарай.</p>
          <a class="bg-ink text-white mx-auto inline-flex min-h-12 items-center px-6 font-black no-underline" href="/products">
            Бараа үзэх →
          </a>
        </section>
      </Show>

      <Show when={cartItems().length > 0}>
        <section class="bg-accent text-on-accent border-ink border-2 p-5 md:p-7" aria-labelledby="demo-checkout-title">
          <div class="flex flex-wrap items-start justify-between gap-5">
            <div>
              <span class="bg-lime text-ink border-ink inline-flex border-2 px-3 py-2 text-xs font-black">ХУВИЙН ДЕМО</span>
              <h1 id="demo-checkout-title" class="mt-5 mb-0 text-4xl font-black tracking-[-0.04em] md:text-6xl">Захиалгын preview</h1>
            </div>
            <p class="m-0 max-w-sm text-sm leading-relaxed font-bold md:text-right">
              Энэ дэлгэц захиалга үүсгэхгүй. QPay, банкны шилжүүлэг болон бусад бодит төлбөр идэвхгүй.
            </p>
          </div>
        </section>

        <div class="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_380px] md:gap-10">
          <section aria-labelledby="demo-items-title">
            <div class="border-ink flex items-end justify-between gap-4 border-b-2 pb-3">
              <h2 id="demo-items-title" class="m-0 text-2xl font-black tracking-[-0.03em]">Таны сонголт</h2>
              <span class="text-sm font-black">{cartItems().length} ТӨРӨЛ</span>
            </div>
            <For each={cartItems()}>
              {item => (
                <article class="border-ink grid grid-cols-[90px_minmax(0,1fr)_auto] gap-4 border-b-2 py-5">
                  <Show when={item.image}>
                    {image => (
                      <ProductImage class="bg-panel border-ink aspect-4/5 w-[90px] border object-cover" image={image()} layout="thumbnail" />
                    )}
                  </Show>
                  <div class="min-w-0">
                    <a class="font-black wrap-break-word hover:bg-lime" href={`/products/${item.productSlug}`}>{item.productName}</a>
                    <p class="text-muted mt-1 mb-0 text-sm font-semibold">{item.variantName} · {item.quantity} ш</p>
                  </div>
                  <strong class="font-number text-right whitespace-nowrap">{formatMnt(item.unitPriceMnt * item.quantity)}</strong>
                </article>
              )}
            </For>
            <a class="hover:bg-lime mt-4 inline-flex min-h-11 items-center px-2 text-sm font-black" href="/products">← Сонголтоо өөрчлөх</a>
          </section>

          <aside class="bg-lime border-ink street-shadow h-fit border-2 p-5 md:sticky md:top-28">
            <h2 class="m-0 text-2xl font-black tracking-[-0.03em]">Демо дүн</h2>
            <div class="border-ink mt-5 flex items-center justify-between border-y-2 py-4 text-lg font-black">
              <span>Барааны дүн</span>
              <strong class="font-number">{formatMnt(subtotal())}</strong>
            </div>
            <p class="mt-4 mb-0 text-sm leading-relaxed font-bold">
              Хүргэлтийн хөлс нэмэгдэхгүй. Захиалгын дугаар, нэхэмжлэх, QR код үүсэхгүй.
            </p>
            <div class="mt-5 grid gap-2" aria-label="Идэвхгүй төлбөрийн аргууд">
              <div class="border-ink bg-panel flex min-h-13 items-center justify-between border-2 px-4 text-sm font-black" aria-disabled="true">
                <span>QPay</span><span>ИДЭВХГҮЙ</span>
              </div>
              <div class="border-ink bg-panel flex min-h-13 items-center justify-between border-2 px-4 text-sm font-black" aria-disabled="true">
                <span>Банкны шилжүүлэг</span><span>ИДЭВХГҮЙ</span>
              </div>
            </div>
            <button class="bg-ink text-white mt-4 min-h-14 w-full cursor-not-allowed px-5 font-black opacity-55" type="button" disabled>
              Төлбөр хийх боломжгүй
            </button>
            <a class="border-ink bg-accent text-on-accent hover:bg-panel mt-3 inline-flex min-h-12 w-full items-center justify-center border-2 px-5 text-center font-black no-underline" href="https://www.instagram.com/hkstoremongolia/" target="_blank" rel="noopener noreferrer">
              Instagram-аар холбогдох ↗
            </a>
          </aside>
        </div>
      </Show>
    </>
  )
}

export function CheckoutView() {
  const [mounted, setMounted] = createSignal(false)
  onMount(() => setMounted(true))

  return (
    <Show when={mounted()} fallback={<div class="grid min-h-[55vh] place-content-center font-bold text-muted">Сагсыг нээж байна…</div>}>
      <PrivateDemoCheckout />
    </Show>
  )
}
