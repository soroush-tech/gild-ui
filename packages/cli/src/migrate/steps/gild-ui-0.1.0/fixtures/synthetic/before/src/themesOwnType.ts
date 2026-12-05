// A `Theme` of the app's own module is not the design system's: its annotation stays.
import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'
import type { Theme } from './brand'

export const brand: Theme = createTheme(baseTheme, { name: 'brand' })
