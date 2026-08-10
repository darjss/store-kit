import { CartLarge2, Home2, Magnifer, Shop } from '@solar-icons/solid/Outline'
import { startCartPersistence } from '@store-kit/storefront/cart/store'
import type { JSX } from 'solid-js'
import { Show, createSignal, lazy, onCleanup, onMount } from 'solid-js'

const StoreChromeInteractive = lazy(() => import('./StoreChromeInteractive'))

type InitialPanel = 'search' | 'cart'

const mobileItemClass =
  'grid min-h-14 place-items-center content-center gap-0.5 py-1.5 text-[0.7rem] font-bold leading-tight text-ink no-underline'

function MobileLink(props: { href: string; label: string; icon: JSX.Element }) {
  return (
    <a href={props.href} class={mobileItemClass}>
      {props.icon}
      <span>{props.label}</span>
    </a>
  )
}

function StaticChrome(props: { open: (panel: InitialPanel) => void }) {
  return (
    <>
      <a
        class="font-bold hover:text-accent max-md:hidden"
        href="/products?focus=search"
        onClick={event => {
          event.preventDefault()
          props.open('search')
        }}
      >
        Хайх
      </a>
      <a
        class="font-bold hover:text-accent max-md:hidden"
        href="/checkout"
        onClick={event => {
          event.preventDefault()
          props.open('cart')
        }}
      >
        Сагс
      </a>
      <nav
        class="border-ink bg-panel fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t-2 pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Үндсэн цэс"
      >
        <MobileLink href="/" label="Нүүр" icon={<Home2 size={22} />} />
        <MobileLink href="/products" label="Бараа" icon={<Shop size={22} />} />
        <a
          href="/products?focus=search"
          class={mobileItemClass}
          onClick={event => {
            event.preventDefault()
            props.open('search')
          }}
        >
          <Magnifer size={22} />
          <span>Хайх</span>
        </a>
        <a
          href="/checkout"
          class={mobileItemClass}
          onClick={event => {
            event.preventDefault()
            props.open('cart')
          }}
        >
          <CartLarge2 size={22} />
          <span>Сагс</span>
        </a>
      </nav>
    </>
  )
}

export function StoreChrome() {
  const [initialPanel, setInitialPanel] = createSignal<InitialPanel>()

  onMount(() => {
    startCartPersistence()

    const openCart = () => setInitialPanel('cart')
    window.addEventListener('storefront:cart-opened', openCart)
    onCleanup(() => window.removeEventListener('storefront:cart-opened', openCart))

    if (new URLSearchParams(location.search).get('focus') === 'search') setInitialPanel('search')
  })

  return (
    <Show when={initialPanel()} fallback={<StaticChrome open={panel => setInitialPanel(panel)} />}>
      {panel => <StoreChromeInteractive initialPanel={panel()} />}
    </Show>
  )
}
