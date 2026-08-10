/* oxlint-disable tailwindcss/no-unknown-classes */
import {
  cartItems,
  startCartPersistence,
} from '@store-kit/storefront/cart/store'
import { formatMnt } from '@store-kit/storefront/format'
import { For, Show, createSignal, onMount } from 'solid-js'

const inputClass =
  'min-h-12 w-full border-2 border-line bg-panel px-4 text-base text-muted disabled:cursor-not-allowed disabled:opacity-70'

function DemoCheckout() {
  const subtotal = () =>
    cartItems().reduce((sum, item) => sum + item.unitPriceMnt * item.quantity, 0)

  return (
    <Show
      when={cartItems().length > 0}
      fallback={
        <section class="grid min-h-[55vh] place-content-center gap-4 text-center">
          <h2 class="m-0 text-3xl font-black">Сагс хоосон байна.</h2>
          <p class="text-muted m-0">Эхлээд каталогоос бараа нэмнэ үү.</p>
          <a
            href="/products"
            class="bg-accent text-on-accent mx-auto inline-flex min-h-12 items-center px-6 font-extrabold no-underline"
          >
            Бараа үзэх →
          </a>
        </section>
      }
    >
      <div class="mx-auto mt-8 grid w-full max-w-6xl gap-10 md:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <section class="border-2 border-ink bg-ink p-5 text-surface" role="note" aria-label="Демо тайлбар">
            <p class="m-0 text-xs font-extrabold text-surface/65">PRIVATE DEMO</p>
            <h2 class="mt-2 mb-0 text-xl font-black">Захиалга болон төлбөр идэвхгүй.</h2>
            <p class="mt-2 mb-0 max-w-[60ch] text-sm leading-relaxed text-surface/75">
              Энэ дэлгэц нь хүргэлтийн алхмыг танилцуулах зориулалттай. Мэдээлэл хадгалахгүй, бодит захиалга үүсгэхгүй.
            </p>
          </section>

          <form class="mt-8" onSubmit={event => event.preventDefault()}>
            <fieldset disabled class="m-0 border-0 p-0">
              <section class="border-t-2 border-ink py-7">
                <h2 class="m-0 text-xl font-black">Холбоо барих</h2>
                <div class="mt-5 grid gap-5 sm:grid-cols-2">
                  <label class="grid gap-2 text-sm font-bold">
                    Нэр
                    <input class={inputClass} name="customer.name" autocomplete="name" placeholder="Таны нэр" />
                  </label>
                  <label class="grid gap-2 text-sm font-bold">
                    Утас
                    <input class={inputClass} name="customer.phone" inputmode="tel" placeholder="9911 2233" />
                  </label>
                </div>
              </section>

              <section class="border-t-2 border-ink py-7">
                <h2 class="m-0 text-xl font-black">Улаанбаатар хүргэлт</h2>
                <div class="mt-5 grid gap-5 sm:grid-cols-2">
                  <label class="grid gap-2 text-sm font-bold">
                    Дүүрэг
                    <select class={inputClass} name="delivery.district">
                      <option>Баянзүрх</option>
                    </select>
                  </label>
                  <label class="grid gap-2 text-sm font-bold">
                    Хороо
                    <input class={inputClass} name="delivery.khoroo" placeholder="Хорооны дугаар" />
                  </label>
                  <label class="grid gap-2 text-sm font-bold sm:col-span-2">
                    Дэлгэрэнгүй хаяг
                    <textarea class={`${inputClass} min-h-28 py-3`} name="delivery.address" placeholder="Байр, орц, тоот" />
                  </label>
                </div>
              </section>

              <section class="border-y-2 border-ink py-7">
                <h2 class="m-0 text-xl font-black">Төлбөр</h2>
                <div class="mt-5 border-2 border-line bg-panel p-4 text-muted" aria-disabled="true">
                  <strong class="text-ink">Төлбөрийн сонголт хаалттай</strong>
                  <p class="mt-1 mb-0 text-sm">QPay болон банкны шилжүүлэг энэ демод ажиллахгүй.</p>
                </div>
              </section>
            </fieldset>
          </form>
        </div>

        <aside class="h-fit border-2 border-ink bg-panel md:sticky md:top-28">
          <div class="border-b-2 border-ink bg-surface p-5">
            <h2 class="m-0 text-xl font-black">Сагсны дүн</h2>
          </div>
          <div class="p-5">
            <For each={cartItems()}>
              {item => (
                <div class="border-line flex justify-between gap-4 border-b py-3 text-sm">
                  <span class="min-w-0">
                    <strong class="block wrap-break-word">{item.productName}</strong>
                    <span class="text-muted">{item.variantName} · {item.quantity} ш</span>
                  </span>
                  <strong class="font-number shrink-0">
                    {formatMnt(item.unitPriceMnt * item.quantity)}
                  </strong>
                </div>
              )}
            </For>
            <div class="flex justify-between gap-4 pt-5 text-lg font-black">
              <span>Барааны дүн</span>
              <strong class="font-number">{formatMnt(subtotal())}</strong>
            </div>
            <p class="text-muted mt-2 text-xs">Хүргэлтийн хөлс тооцоогүй.</p>
            <button
              type="button"
              disabled
              class="mt-5 min-h-14 w-full cursor-not-allowed bg-ink px-5 font-extrabold text-surface opacity-45"
            >
              Захиалга үүсгэх →
            </button>
            <p class="text-muted mt-3 mb-0 text-center text-xs">Хувийн демо · Төлбөр хийхгүй</p>
          </div>
        </aside>
      </div>
    </Show>
  )
}

export function CheckoutView() {
  const [mounted, setMounted] = createSignal(false)
  onMount(() => {
    startCartPersistence()
    setMounted(true)
  })

  return (
    <Show
      when={mounted()}
      fallback={<div class="grid min-h-[50vh] place-content-center text-muted">Сагсыг шалгаж байна…</div>}
    >
      <DemoCheckout />
    </Show>
  )
}
