import { alpha } from '../utils/alpha'
import { generateBoxShadow } from '../utils/generateBoxShadow'
import { baseTheme } from './baseTheme'
import { createTheme } from './createTheme'
import type { ThemeShape } from './shape'

// One base color for every shadow - the elevation array and component shadows
// (e.g. the Switch thumb) all composite from `shadow.color`.
const shadow = { color: '#000000', opacity: 0.4 }

/**
 * `baseTheme` with neutral dark colors: grey `default`, `primary` and `secondary`, and status colors
 * that keep their hues, since grey cannot say a status. An app that sets no colors looks unbranded;
 * it sets its brand with `createTheme(darkTheme, { palette: { primary: ... } })`. Every text pair
 * holds 4.5:1 and every line of a control 3:1 (themes.contrast.test.ts).
 */
export const darkTheme: ThemeShape = createTheme(baseTheme, {
  name: 'dark',
  colorScheme: 'dark',
  // Checkbox, Radio and Switch: their neutral color, `palette.default.main`'s grey, read on every
  // surface as text and as a control's line; the track of a switch that is off, a grey that stands out
  // from every surface and well below the light greys of a checked track; and its thumb, light on it.
  control: { color: '#B8B8B8', track: '#707070', thumb: '#FFFFFF' },
  palette: {
    // The neutral color: a fill with near-black text, and a text color of its own, read on every surface
    // and on a 16% tint of itself.
    default: {
      main: '#B8B8B8',
      light: '#C7C7C7',
      dark: '#A3A3A3',
      // The light theme's text: a near-black, not pure black.
      contrastText: '#1A1A1A',
    },
    primary: {
      main: '#E0E0E0',
      light: '#F5F5F5',
      dark: '#BDBDBD',
      contrastText: '#000000',
    },
    secondary: {
      main: '#9E9E9E',
      light: '#C2C2C2',
      dark: '#7A7A7A',
      contrastText: '#000000',
    },
    success: {
      main: '#66BB6A',
      light: '#81C784',
      dark: '#43A047',
      contrastText: '#000000',
    },
    error: {
      main: '#E57373',
      light: '#EF9A9A',
      dark: '#E53935',
      contrastText: '#000000',
    },
    info: {
      main: '#29B6F6',
      light: '#4FC3F7',
      dark: '#0288D1',
      contrastText: '#000000',
    },
    warning: {
      main: '#FFA726',
      light: '#FFB74D',
      dark: '#F57C00',
      contrastText: '#000000',
    },
  },
  background: {
    backdrop: '#000000B3',
    appBar: '#000000B3',
    glass: '#0000004D',
    modal: '#131313',
    default: '#262626',
    primary: '#0E0E0E',
    secondary: '#1A1A1A',
    paper: '#131313',
    terminal: '#000000',
    grid: alpha('#FFFFFF', 0.06),
    transparent: '#00000000',
    scrollbar: '#B3B3B380',
    scrollbarTrack: '#38383880',
  },
  text: {
    inherit: 'inherit',
    initial: '#FFFFFF',
    primary: '#F2F2F2',
    secondary: '#9C9C9C',
    // Exempt from contrast (WCAG), but kept dimmer than secondary and still readable.
    disabled: '#666666',
    error: '#E57373',
    success: '#66BB6A',
    info: '#29B6F6',
    warning: '#FFA726',
  },
  border: {
    default: '#262626',
    light: alpha('#FFFFFF', 0.1),
    primary: '#E0E0E0',
    dark: '#616161',
  },
  skeleton: {
    base: alpha('#F2F2F2', 0.11),
    highlight: alpha('#363636', 0.65),
  },
  logoFilter: 'brightness(0) invert(1)',
  portraitBlend: 'screen',
  shadow,
  shadows: Array.from({ length: 25 }, (_, elevation) =>
    generateBoxShadow(elevation, alpha(shadow.color, shadow.opacity))
  ),
})
