// A `Theme` of the app's own module is not the design system's: its annotation stays.
import { baseTheme, createTheme } from '@gild-ui/core/theme'
import type { Theme } from './brand'

export const brand: Theme = createTheme(baseTheme, { name: 'brand' })
