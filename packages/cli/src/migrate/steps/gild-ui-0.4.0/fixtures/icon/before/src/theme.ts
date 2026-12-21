import { createTheme, defineThemes, lightTheme, darkTheme, px, rem } from '@gild-ui/core/theme'

const large = '2.5rem'

// Steps in px or rem, written with the helpers or as text, and the base's own steps: nothing to report.
export const brand = createTheme(lightTheme, {
  icon: { ...lightTheme.icon, sm: px(14), md: '1.25rem', lg: `24px` },
})

// Steps a phone cannot read as a number, or that the step cannot read: each is reported.
export const themes = defineThemes({
  light: brand,
  dark: createTheme(darkTheme, {
    icon: { sm: '1em', md: 'calc(1rem + 4px)', lg: large },
  }),
  dim: { ...darkTheme, icon: { sm: 16, md: rem(1.25), lg: `${large}` } },
})
