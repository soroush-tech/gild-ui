import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme, px } from '@gild-ui/core/theme'
import { groupsOf } from './colors'

// The app's brand themes, every colour its own: the skeleton's highlight is set, its fill was the
// colour of the text.
const brandLight = createTheme(baseTheme, {
  ...groupsOf(lightTheme),
  radii: { ...baseTheme.radii, md: px(10) },
  skeleton: {
    base: '#1A1A1A1C',
    highlight: '#FFFFFFA6',
  },
})

const brandDark = createTheme(baseTheme, { ...groupsOf(darkTheme), skeleton: { base: '#F2F2F21C', highlight: '#363636A6' } })

export const themes = defineThemes({
  light: brandLight,
  dark: brandDark,
  contrast: createTheme(baseTheme, {
    ...groupsOf(darkTheme),
    colorScheme: 'dark',
    skeleton: { base: '#F2F2F21C', highlight: '#000000A6' },
  }),
})

// On a theme of Gild UI the skeleton keeps its fill.
export const quiet = createTheme(lightTheme, { skeleton: { highlight: '#FFFFFF80' } })
export const borrowed = createTheme(baseTheme, { ...groupsOf(darkTheme), skeleton: darkTheme.skeleton })
