// A `Theme` of the app's own module is not the design system's: its annotation stays.
import { darkTheme, createTheme } from '@gild-ui/core/theme'
import type { Theme } from './brand'

export const brand: Theme = createTheme(darkTheme, { name: 'brand' })
