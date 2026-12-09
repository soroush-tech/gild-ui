import { toPhoneTheme } from '@gild-ui/shared/hybrid/theme'
import type { PlatformTheme } from './types'

/** The theme as the binding for phones reads it: its letter spacings in points instead of em. */
export const platformTheme: PlatformTheme = toPhoneTheme
