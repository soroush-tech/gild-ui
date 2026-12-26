// The two ways to build a theme. On `lightTheme` or `darkTheme`, which have their colors, any part may
// be set: a brand is a palette color. On `baseTheme`, the structure with no color, every color group
// is set in full - a theme of an app that writes all its colors, as soroush.tech does.
import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'
import { alpha, generateBoxShadow } from '@gild-ui/core/utils'

const ink = '#1a1c1c'
const entry = (main: string, light: string, dark: string, contrastText: string) => ({
  main,
  light,
  dark,
  contrastText,
})

const full = createTheme(baseTheme, {
  name: 'paper',
  colorScheme: 'light',
  logoFilter: 'brightness(0)',
  portraitBlend: 'multiply',
  portraitOpacity: 1,
  shadow: { color: '#000000', opacity: 0.1 },
  shadows: Array.from({ length: 25 }, (_, elevation) =>
    generateBoxShadow(elevation, alpha('#000000', 0.1))
  ),
  control: { color: '#616161', track: '#8a8a8a', thumb: '#ffffff' },
  palette: {
    default: entry('#5e6065', '#8f9094', '#111214', '#ffffff'),
    primary: entry('#0768cf', '#3394f0', '#0b2d50', '#ffffff'),
    secondary: entry('#5acc57', '#d4f9d2', '#3aaa37', '#ffffff'),
    success: entry('#009928', '#e8ffe5', '#006413', '#ffffff'),
    error: entry('#ba1a1a', '#ffdad6', '#93000a', '#ffffff'),
    info: entry('#0071a4', '#e0faff', '#004d70', '#ffffff'),
    warning: entry('#cca800', '#fff0a0', '#8c6d00', '#ffffff'),
  },
  background: {
    backdrop: '#00000080',
    appBar: '#ffffffd9',
    glass: '#ffffff4d',
    modal: '#ffffff',
    default: '#eeeeee',
    primary: '#f9f9f9',
    secondary: '#f3f3f3',
    paper: '#ffffff',
    terminal: '#eeeeee',
    grid: alpha('#000000', 0.06),
    transparent: '#00000000',
    scrollbar: '#0000004d',
    scrollbarTrack: '#f3f3f380',
  },
  text: {
    inherit: 'inherit',
    initial: ink,
    primary: ink,
    secondary: '#444748',
    disabled: alpha(ink, 0.45),
    error: '#ba1a1a',
    success: '#009928',
    info: '#0071a4',
    warning: '#8c6d00',
  },
  border: { default: '#1a1c1c24', light: '#0073181a', primary: '#0768cf', dark: '#003d0b' },
  skeleton: { base: '#1a1a1a1c', highlight: '#ffffffa6' },
})

const brand = createTheme(darkTheme, {
  palette: { primary: entry('#3ddc97', '#7ae8b9', '#1fa86f', '#06231a') },
})

const quiet = createTheme(lightTheme, { text: { primary: ink } })

export const themes = defineThemes({ full, brand, quiet }, {})

// What a theme built on `baseTheme` reads is typed by what it set.
export const scheme: 'light' | 'dark' = themes.full.colorScheme
export const primary: string = themes.brand.palette.primary.main
