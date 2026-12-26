import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'

// A light theme on darkTheme by its colorScheme alone, in a file that imports darkTheme only.
export const legacy = createTheme(darkTheme, { control: lightTheme.control, palette: { default: lightTheme.palette.default }, name: 'legacy', colorScheme: 'light' })
