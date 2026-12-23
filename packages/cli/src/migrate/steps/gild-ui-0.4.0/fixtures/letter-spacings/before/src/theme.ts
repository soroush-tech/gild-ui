import { createTheme, defineThemes, lightTheme, darkTheme, px } from '@gild-ui/core/theme'

const loose = '0.3em'

// Steps in em or px, as text or written with the helpers, and the base's own steps: nothing to report.
export const brand = createTheme(lightTheme, {
  letterSpacings: { ...lightTheme.letterSpacings, wide: '0.06em', label: px(-0.5) },
})

// Steps a phone cannot read against the size of the text, or that the step cannot read: each is reported.
export const themes = defineThemes({
  light: brand,
  dark: createTheme(darkTheme, {
    letterSpacings: { normal: 'normal', wide: '0.1rem', widest: loose },
  }),
})
