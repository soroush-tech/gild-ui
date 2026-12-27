import { baseTheme, createTheme, darkTheme, lightTheme } from '@gild-ui/core/theme'
import { surfaces } from './surfaces'

// The neutral of the selection controls, moved to their defaultProps.
export const calm = createTheme(lightTheme, {
  components: {
    Checkbox: { defaultProps: { color: 'secondary' } },
    Radio: { defaultProps: { color: 'secondary' } },
    Switch: { defaultProps: { color: 'secondary' } },
    ToggleButton: { defaultProps: { color: 'secondary' } },
    ToggleButtonGroup: { defaultProps: { color: 'secondary' } },
  },
  defaults: { size: 'md' },
})

// Its components name none of the five: their entries join them.
export const night = createTheme(darkTheme, {
  components: { Checkbox: { defaultProps: { color: 'info' } }, Radio: { defaultProps: { color: 'info' } }, Switch: { defaultProps: { color: 'info' } }, ToggleButton: { defaultProps: { color: 'info' } }, ToggleButtonGroup: { defaultProps: { color: 'info' } }, Button: { defaultProps: { size: 'sm' } } },
})

// Its components set a Switch already: left to a person.
export const busy = createTheme(lightTheme, {
  defaults: { neutralColor: 'primary' },
  components: { Switch: { defaultProps: { size: 'lg' } } },
})

// On baseTheme: control loses its color and takes the theme's paper.
export const paper = createTheme(baseTheme, {
  colorScheme: 'light',
  control: {
    track: '#707070',
    thumb: '#CECECE',
    paper: '#FFFFFF',
  },
  background: { default: '#EEEEEE', paper: '#FFFFFF' },
})

// On baseTheme with surfaces of its own elsewhere: its paper is left to a person.
export const elsewhere = createTheme(baseTheme, {
  colorScheme: 'dark',
  control: { track: '#707070', thumb: '#FFFFFF' },
  background: surfaces,
})

// On lightTheme, which carries its paper: control only loses its color.
export const tinted = createTheme(lightTheme, {
  control: { thumb: '#CECECE' },
})
