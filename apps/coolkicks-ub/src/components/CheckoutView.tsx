import { cartItems, startCartPersistence } from '@store-kit/storefront/cart/store'
import { formatMnt } from '@store-kit/storefront/format'
import { Button } from '@store-kit/ui'
import { For, Show, createSignal, onMount } from 'solid-js'

const subtotal = () =>
  cartItems().reduce((sum, item) => sum + item.unitPriceMnt * item.quantity, 0)

export function CheckoutView() {
  const [mounted, setMounted] = createSignal(false)

  onMount(() => {
    startCartPersistence()
    setMounted(true)
  })

  return (
    <Show
      when={mounted()}
      fallback={
        <div class="grid min-h-[50vh] place-content-center text-muted">Сагсыг шалгаж байна…</div>
      }
    >
      <Show
        when={cartItems().length > 0}
        fallback={
          <section class="border-line grid min-h-[50vh] place-content-center border-y text-center">
            <h2 class="m-0 text-3xl font-extrabold tracking-tight">Сагс хоосон байна</h2>
            <p class="text-muted mt-2">Эхлээд кетээ сонгоно уу.</p>
            <a
              href="/products"
              class="bg-ink text-surface mx-auto mt-4 inline-flex min-h-12 items-center px-5 font-extrabold no-underline"
            >
              Кет үзэх
            </a>
          </section>
        }
      >
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <section aria-labelledby="demo-cart-title">
            <div class="border-line flex items-end justify-between gap-4 border-b pb-4">
              <div>
                <p class="text-accent m-0 text-sm font-extrabold">Сонгосон бараа</p>
                <h2 id="demo-cart-title" class="mt-1 mb-0 text-3xl font-extrabold tracking-[-0.03em]">
                  Демо сагс
                </h2>
              </div>
              <span class="font-number text-muted text-sm">{cartItems().length} төрөл</span>
            </div>
            <For each={cartItems()}>
              {item => (
                <article class="border-line grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b py-5">
                  <div>
                    <a href={`/products/${item.productSlug}`} class="font-extrabold hover:text-accent">
                      {item.productName}
                    </a>
                    <p class="text-muted mt-1 mb-0 text-sm">
                      {item.variantName} · {item.quantity} ш
                    </p>
                  </div>
                  <strong class="font-number whitespace-nowrap">
                    {formatMnt(item.unitPriceMnt * item.quantity)}
                  </strong>
                </article>
              )}
            </For>
          </section>

          <aside class="bg-ink text-surface h-fit p-6 lg:sticky lg:top-28">
            <p class="text-court m-0 text-sm font-extrabold">Хувийн демо</p>
            <h2 class="mt-2 mb-0 text-2xl font-extrabold">Төлбөр идэвхгүй</h2>
            <p class="mt-3 text-sm leading-relaxed text-white/72">
              Энэ хуудас захиалга, QPay нэхэмжлэл эсвэл дансны шилжүүлэг үүсгэхгүй.
            </p>
            <div class="mt-6 flex items-center justify-between border-y border-white/20 py-4">
              <span class="font-bold">Барааны дүн</span>
              <strong class="font-number text-xl">{formatMnt(subtotal())}</strong>
            </div>
            <Button
              type="button"
              class="mt-5 min-h-14 w-full cursor-not-allowed bg-white/14 font-extrabold text-white shadow-none disabled:opacity-100"
              disabled
            >
              Демо — төлбөр хийхгүй
            </Button>
            <a
              href="https://www.instagram.com/coolkicksub/"
              target="_blank"
              rel="noopener noreferrer"
              class="mt-4 flex min-h-11 items-center justify-center border border-white/40 px-4 text-sm font-extrabold no-underline hover:border-white"
            >
              Бодит үлдэгдэл лавлах →
            </a>
          </aside>
        </div>
      </Show>
    </Show>
  )
}
