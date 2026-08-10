import { cartItems } from '@store-kit/storefront/cart/store'
import { formatMnt } from '@store-kit/storefront/format'
import { Button } from '@store-kit/ui'
import { For, Show, createSignal, onMount } from 'solid-js'

const subtotal = () =>
  cartItems().reduce((sum, item) => sum + item.unitPriceMnt * item.quantity, 0)

export function CheckoutView() {
  const [mounted, setMounted] = createSignal(false)
  onMount(() => setMounted(true))

  return (
    <Show
      when={mounted()}
      fallback={<div class="grid min-h-64 place-items-center text-muted">Сагсыг шалгаж байна…</div>}
    >
      <Show
        when={cartItems().length > 0}
        fallback={
          <section class="grid min-h-80 place-items-center border-y border-line text-center">
            <div>
              <h2 class="m-0 text-3xl font-black tracking-[-0.035em]">Сагс хоосон байна.</h2>
              <a class="mt-5 inline-block font-bold text-accent" href="/products">
                Коллекц үзэх →
              </a>
            </div>
          </section>
        }
      >
        <div class="grid gap-10 md:grid-cols-[minmax(0,1fr)_380px] md:gap-16">
          <section aria-labelledby="demo-cart-title">
            <h2 id="demo-cart-title" class="m-0 text-2xl font-black tracking-[-0.025em]">
              Сонгосон бараа
            </h2>
            <div class="mt-5 border-t border-line">
              <For each={cartItems()}>
                {item => (
                  <article class="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-line py-5">
                    <div>
                      <h3 class="m-0 text-base font-black">{item.productName}</h3>
                      <p class="m-0 mt-1 text-sm text-muted">
                        {item.variantName} · {item.quantity} ш
                      </p>
                    </div>
                    <strong class="font-number whitespace-nowrap">
                      {formatMnt(item.unitPriceMnt * item.quantity)}
                    </strong>
                  </article>
                )}
              </For>
            </div>
          </section>

          <aside class="h-fit border-t-4 border-accent bg-accent-soft p-6 md:sticky md:top-28">
            <p class="m-0 font-bold text-accent">Хувийн демо</p>
            <h2 class="m-0 mt-3 text-2xl font-black tracking-[-0.025em]">Төлбөр хаалттай</h2>
            <p class="mt-3 text-sm leading-relaxed text-muted">
              Энэ танилцуулга захиалга хадгалахгүй. QPay нэхэмжлэл болон банкны шилжүүлэг үүсэхгүй.
            </p>
            <div class="mt-6 flex justify-between border-y border-line py-4 text-lg font-bold">
              <span>Демо дүн</span>
              <strong class="font-number">{formatMnt(subtotal())}</strong>
            </div>
            <Button
              type="button"
              class="mt-6 min-h-14 w-full rounded-none bg-accent font-bold text-on-accent shadow-none"
              disabled
            >
              Төлбөр идэвхгүй
            </Button>
            <a
              class="mt-4 flex min-h-11 items-center justify-center text-sm font-bold text-accent"
              href="https://www.instagram.com/enush_clothing/"
              rel="noopener noreferrer"
              target="_blank"
            >
              Enush Clothing-тэй холбогдох
            </a>
          </aside>
        </div>
      </Show>
    </Show>
  )
}
