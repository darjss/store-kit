/* oxlint-disable tailwindcss/no-unknown-classes */
import { cartItems } from '@store-kit/storefront/cart/store'
import { formatMnt } from '@store-kit/storefront/format'
import { Button } from '@store-kit/ui'
import { For, Show, createSignal, onMount } from 'solid-js'

const instagramUrl = 'https://www.instagram.com/keenstoremongolia/'

function DemoCheckout() {
  const total = () =>
    cartItems().reduce((sum, item) => sum + item.unitPriceMnt * item.quantity, 0)

  return (
    <Show
      when={cartItems().length > 0}
      fallback={
        <section class="grid min-h-[55vh] place-content-center gap-4 text-center">
          <p class="m-0 text-sm font-bold text-accent">Хувийн демо</p>
          <h1 class="m-0 text-3xl font-extrabold tracking-tight">Сагс хоосон байна.</h1>
          <a class="font-bold text-accent" href="/products">Пүүз үзэх →</a>
        </section>
      }
    >
      <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <header class="border-b border-line pb-7">
            <p class="m-0 text-sm font-bold text-accent">Хувийн демо checkout</p>
            <h1 class="mt-3 mb-0 text-3xl font-extrabold tracking-[-0.03em] text-balance md:text-5xl">
              Сонголтоо шалгах
            </h1>
            <p class="mt-3 mb-0 max-w-2xl leading-relaxed text-muted">
              Энэ дэлгэц зөвхөн каталогийн урсгалыг танилцуулна. Хувийн мэдээлэл авахгүй, бодит захиалга үүсгэхгүй.
            </p>
          </header>

          <section class="mt-8" aria-labelledby="demo-items-title">
            <div class="flex items-end justify-between gap-4">
              <h2 id="demo-items-title" class="m-0 text-xl font-extrabold">Сонгосон пүүз</h2>
              <span class="font-number text-sm font-bold text-muted">{cartItems().length} мөр</span>
            </div>
            <div class="mt-4 divide-y divide-line border-y border-line">
              <For each={cartItems()}>
                {item => (
                  <article class="grid grid-cols-[minmax(0,1fr)_auto] gap-5 py-4">
                    <div class="min-w-0">
                      <a class="font-bold wrap-break-word hover:text-accent" href={`/products/${item.productSlug}`}>
                        {item.productName}
                      </a>
                      <p class="mt-1 mb-0 text-sm text-muted">{item.variantName} · {item.quantity} ш</p>
                    </div>
                    <strong class="font-number whitespace-nowrap">
                      {formatMnt(item.unitPriceMnt * item.quantity)}
                    </strong>
                  </article>
                )}
              </For>
            </div>
          </section>

          <section class="mt-8 border border-accent/50 bg-accent-soft p-5" role="status">
            <h2 class="m-0 text-lg font-extrabold">Бодит төлбөрийг хаасан</h2>
            <p class="mt-2 mb-0 max-w-2xl text-sm leading-relaxed text-muted">
              QPay, банкны шилжүүлэг, захиалга баталгаажуулах үйлдэл энэ хувийн демод ажиллахгүй.
            </p>
          </section>
        </div>

        <aside class="h-fit border border-line bg-panel p-5 lg:sticky lg:top-28">
          <h2 class="m-0 text-xl font-extrabold">Демо дүн</h2>
          <div class="mt-5 flex items-center justify-between border-y border-line py-4">
            <span class="text-sm font-bold text-muted">Барааны дүн</span>
            <strong class="font-number text-xl">{formatMnt(total())}</strong>
          </div>
          <p class="mt-4 text-sm leading-relaxed text-muted">Хүргэлтийн үнэ тооцоогүй. Төлбөр авахгүй.</p>
          <Button
            type="button"
            class="mt-4 min-h-14 w-full rounded-action bg-panel-strong font-bold text-muted shadow-none"
            disabled
          >
            Төлбөр идэвхгүй
          </Button>
          <a
            class="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-action border border-line px-4 text-sm font-bold no-underline hover:border-accent hover:text-accent"
            href={instagramUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Instagram хаяг үзэх
          </a>
        </aside>
      </div>
    </Show>
  )
}

export function CheckoutView() {
  const [mounted, setMounted] = createSignal(false)
  onMount(() => setMounted(true))

  return (
    <Show
      when={mounted()}
      fallback={<div class="grid min-h-[55vh] place-content-center text-muted">Сагсыг шалгаж байна…</div>}
    >
      <DemoCheckout />
    </Show>
  )
}
