type CatalogParam = 'category' | 'query'

type CatalogPatch = Partial<Record<CatalogParam, string | undefined>>

const catalogParams: CatalogParam[] = ['category', 'query']

const categoryLabels: Record<string, string> = {
  sneakers: 'Sneaker',
  'kids-sneakers': 'Хүүхдийн sneaker',
  tracksuits: 'Спорт хослол',
  sets: 'Хувцасны сет',
}

export const categoryLabel = (category: { slug: string; name: string }) =>
  categoryLabels[category.slug] ?? category.name

export function catalogHref(current: URLSearchParams, patch: CatalogPatch = {}) {
  const next = new URLSearchParams()

  for (const name of catalogParams) {
    const value = name in patch ? patch[name] : current.get(name)
    if (value) next.set(name, value)
  }

  const query = next.toString()
  return query ? `/products?${query}` : '/products'
}
