import { baseTheme, createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

// A brand theme on lightTheme sets its own thumb, one on baseTheme every color group.
export const brand = createTheme(lightTheme, {
  palette: { primary: { main: '#0A7A5A' } },
  switch: { thumb: '#F5F5F5' },
})

export const themes = defineThemes(
  {
    light: brand,
    dark: createTheme(baseTheme, {
      colorScheme: 'dark',
      palette: darkTheme.palette,
      background: darkTheme.background,
      text: darkTheme.text,
      border: darkTheme.border,
      skeleton: darkTheme.skeleton,
      switch: { thumb: '#E0E0E0' },
      shadow: darkTheme.shadow,
      shadows: darkTheme.shadows,
      logoFilter: darkTheme.logoFilter,
      portraitBlend: darkTheme.portraitBlend,
    }),
  },
  {}
)
