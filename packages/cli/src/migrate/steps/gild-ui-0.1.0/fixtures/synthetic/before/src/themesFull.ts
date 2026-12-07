// A theme that sets every color itself stays on `baseTheme`; one that sets a few, and the theme read
// as a whole, read `darkTheme`, the dark theme `baseTheme` was (THM-013).
import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'

const shadow = { color: '#000000', opacity: 0.2 }
const entry = (main: string, contrastText: string) => ({ main, light: main, dark: main, contrastText })

export const paper = createTheme(baseTheme, {
  name: 'paper',
  colorScheme: 'light',
  logoFilter: 'brightness(0)',
  portraitBlend: 'multiply',
  shadow,
  shadows: Array.from({ length: 25 }, () => 'none'),
  switch: { thumb: '#FFFFFF' },
  palette: {
    default: { main: '#EEEEEE', light: '#F5F5F5', dark: '#E0E0E0', contrastText: '#1A1A1A' },
    primary: { main: '#0A7A5A', light: '#3D9B80', dark: '#075640', contrastText: '#FFFFFF' },
    secondary: { main: '#616161', light: '#757575', dark: '#4A4A4A', contrastText: '#FFFFFF' },
    success: { main: '#2B6E2F', light: '#2E7D32', dark: '#1B5E20', contrastText: '#FFFFFF' },
    error: { main: '#C62828', light: '#D32F2F', dark: '#B71C1C', contrastText: '#FFFFFF' },
    info: { main: '#01579B', light: '#0277BD', dark: '#01467D', contrastText: '#FFFFFF' },
    warning: { main: '#A84300', light: '#C25100', dark: '#8A3700', contrastText: '#FFFFFF' },
  },
  background: {
    backdrop: '#00000080',
    appBar: '#FFFFFFB3',
    glass: '#FFFFFF4D',
    modal: '#FFFFFF',
    default: '#EEEEEE',
    primary: '#FAFAFA',
    paper: '#FFFFFF',
    terminal: '#FFFFFF',
    grid: '#0000000F',
    transparent: '#FFFFFF00',
    scrollbar: '#4C4C4C80',
    scrollbarTrack: '#C7C7C780',
  },
  text: {
    inherit: 'inherit',
    initial: '#000000',
    primary: '#1A1A1A',
    secondary: '#616161',
    disabled: '#9E9E9E',
    error: '#C62828',
    success: '#2B6E2F',
    info: '#01579B',
    warning: '#A84300',
  },
  border: { primary: '#0A7A5A' },
  skeleton: { highlight: '#FFFFFFA6' },
})

export const brand = createTheme(baseTheme, {
  name: 'brand',
  palette: { primary: entry('#3DDC97', '#06231A') },
})

export const fallback = { ...baseTheme, name: 'fallback' }
export const pageColor = baseTheme.background.primary
