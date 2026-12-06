import { darkTheme, createTheme } from '@gild-ui/core/theme'

const Heading = 'h1' as unknown as string

export const light = createTheme(darkTheme, {
  name: 'light',
  components: { Button: { defaultProps: { size: 'sm' } } },
})

export const dark = createTheme(darkTheme, {
  name: 'dark',
  components: { Button: { defaultProps: { size: 'md' } } },
  typography: { h1: { element: Heading } },
})

export const plain = createTheme(darkTheme, { name: 'plain' })
