import { startCartPersistence } from '@store-kit/storefront/cart/store'
import { Show, createSignal, lazy, onCleanup, onMount } from 'solid-js'

const StoreChromeInteractive = lazy(() => import('./StoreChromeInteractive'))

type InitialPanel = 'search' | 'cart'

function StaticChrome(props: { open: (panel: InitialPanel) => void }) {
  return (
    <>
      <a
        class="hover:bg-lime min-h-11 px-3 py-3 font-black max-md:hidden"
        href="/products?focus=search"
        onClick={event => {
          event.preventDefault()
          props.open('search')
        }}
      >
        Хайх
      </a>
      <a
        class="border-ink hover:bg-accent min-h-11 border-2 px-4 py-2.5 font-black max-md:hidden"
        href="/checkout"
        onClick={event => {
          event.preventDefault()
          props.open('cart')
        }}
      >
        Сагс
      </a>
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
