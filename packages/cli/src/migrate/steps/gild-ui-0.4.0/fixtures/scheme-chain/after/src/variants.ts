import { createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import { brand } from '@/themes/brand'
import { light } from './themes/light'
import { gone } from './themes/gone'

// The chain in one file: the light theme is given its neutrals, the dark one on it is reported.
const day = createTheme(darkTheme, { control: lightTheme.control, palette: { default: lightTheme.palette.default }, colorScheme: 'light' })
export const night = createTheme(day, { colorScheme: 'dark' })

// A chain of one scheme: nothing to report.
export const dusk = createTheme(light, { name: 'dusk', colorScheme: 'light' })

// A dark theme on the light one that sets both groups itself: nothing to report.
export const settled = createTheme(light, {
  colorScheme: 'dark',
  control: darkTheme.control,
  palette: { ...darkTheme.palette, primary: { main: '#7FD1B9' } },
})

// Bases that cannot be followed - a call result, a module of an alias, a file that is not there -
// get no report.
export const called = createTheme(createTheme(lightTheme, {}), { colorScheme: 'dark' })
export const aliased = createTheme(brand, { colorScheme: 'dark' })
export const missing = createTheme(gone, { colorScheme: 'dark' })
