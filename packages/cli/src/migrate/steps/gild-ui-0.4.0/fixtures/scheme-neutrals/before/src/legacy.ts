import { createTheme, darkTheme } from '@gild-ui/core/theme'

// A light theme on darkTheme by its colorScheme alone, in a file that imports darkTheme only.
export const legacy = createTheme(darkTheme, { name: 'legacy', colorScheme: 'light' })
