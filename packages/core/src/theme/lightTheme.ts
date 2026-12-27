import { alpha } from '../utils/alpha'
import { generateBoxShadow } from '../utils/generateBoxShadow'
import { baseTheme } from './baseTheme'
import { createTheme } from './createTheme'
import type { ThemeShape } from './shape'

// One base color for every shadow, lighter than the dark theme's: on a light page a shadow is
// seen at less.
const shadow = { color: '#000000', opacity: 0.2 }

/**
 * `baseTheme` with neutral light colors, the mirror of `darkTheme`: a near-black `primary`, a
 * mid-grey `secondary`, a dark-grey `default` (a text color as well as a fill), and status colors
 * deep enough for white text and for text on a light page. An app sets its brand with
 * `createTheme(lightTheme, { palette: { primary: ... } })`. Every text pair holds 4.5:1 and every
 * line of a control 3:1 (themes.contrast.test.ts).
 */
export const lightTheme: ThemeShape = createTheme(baseTheme, {
  name: 'light',
  colorScheme: 'light',
  // Checkbox, Radio and Switch off or unchecked: the track of a switch and the line of a box or a ring,
  // a grey that stands out from every surface; and the thumb, a light grey on it that is no white, which
  // the paper is. The paper of the form inputs is the paper's.
  control: { track: '#707070', thumb: '#CECECE', paper: '#FFFFFF' },
  palette: {
    // The neutral color: a fill with near-white text, and a text color of its own, read on every surface
    // and on a 16% tint of itself.
    default: {
      main: '#545454',
      light: '#6D6D6D',
      dark: '#242424',
      // The dark theme's text: a near-white, not pure white.
      contrastText: '#F2F2F2',
    },
    primary: {
      main: '#212121',
      light: '#5A5A5A',
      dark: '#000000',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#616161',
      light: '#767676',
      dark: '#2D2D2D',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#2B6E2F',
      light: '#2F8133',
      dark: '#0D2F10',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#C62828',
      light: '#D33030',
      dark: '#510C0C',
      contrastText: '#FFFFFF',
    },
    info: {
      main: '#01579B',
      light: '#0279C0',
      dark: '#012D51',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#A84300',
      light: '#C35100',
      dark: '#4C1E00',
      contrastText: '#FFFFFF',
    },
  },
  background: {
    // A scrim stays dark on a light page.
    backdrop: '#00000080',
    appBar: '#FFFFFFB3',
    glass: '#FFFFFF4D',
    modal: '#FFFFFF',
    default: '#EEEEEE',
    primary: '#FAFAFA',
    secondary: '#F5F5F5',
    paper: '#FFFFFF',
    terminal: '#FFFFFF',
    grid: alpha('#000000', 0.06),
    transparent: '#FFFFFF00',
    scrollbar: '#4C4C4C80',
    scrollbarTrack: '#C7C7C780',
  },
  text: {
    inherit: 'inherit',
    initial: '#000000',
    primary: '#1A1A1A',
    secondary: '#616161',
    // Exempt from contrast (WCAG), but kept dimmer than secondary and still readable.
    disabled: '#9E9E9E',
    error: '#C62828',
    success: '#2B6E2F',
    info: '#01579B',
    warning: '#A84300',
  },
  border: {
    default: '#E0E0E0',
    light: alpha('#000000', 0.12),
    primary: '#212121',
    dark: '#9E9E9E',
  },
  skeleton: {
    base: alpha('#1A1A1A', 0.11),
    highlight: alpha('#FFFFFF', 0.65),
  },
  logoFilter: 'brightness(0)',
  portraitBlend: 'multiply',
  shadow,
  shadows: Array.from({ length: 25 }, (_, elevation) =>
    generateBoxShadow(elevation, alpha(shadow.color, shadow.opacity))
  ),
})
