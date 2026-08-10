const categoryNames: Record<string, string> = {
  backpacks: 'Үүргэвч',
  handbags: 'Цүнх',
  cameras: 'Камер',
  sneakers: 'Пүүз',
  flats: 'Намхан гутал',
  boots: 'Усны гутал',
  tops: 'Цамц',
}

export const categoryName = (slug: string, fallback: string) => categoryNames[slug] ?? fallback
