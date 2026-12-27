import { createTheme, defineThemes, lightTheme, darkTheme, em, px, rem } from '@gild-ui/core/theme'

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

// Steps written with rem(), a length a phone does not read against the size of the text: each is reported.
export const studio = createTheme(lightTheme, {
  letterSpacings: { tight: rem(-0.01), wide: rem(0.05), wider: rem(0.1), label: em(0.06) },
})
