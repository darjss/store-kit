/* oxlint-disable import/no-relative-parent-imports */
import { parseStoreConfig } from '@store-kit/config'

import storeJson from '../../store.json'

export const store = parseStoreConfig(storeJson)

export const defaultTheme = {
  accent: '#e31b23',
  ink: '#090909',
  surface: '#f3f3ef',
  radius: 'sm',
} as const

export const theme = store.theme ?? defaultTheme

export const radiusValues = {
  sm: '0.125rem',
  md: '0.375rem',
  lg: '0.625rem',
} as const
