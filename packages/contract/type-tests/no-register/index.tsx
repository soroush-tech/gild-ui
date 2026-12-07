// With no registration the colors are the built-in ones; the error names a color that is not. The
// provider takes the built-in theme and one that changes its values, and rejects a theme that adds a
// key: the app forgot to register its themes (`no-register-message` holds what the error says).
import { Button } from '@gild-ui/react/Button'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { createTheme, darkTheme, defineThemes, lightTheme } from '@gild-ui/core/theme'

export const Screen = () => (
  <>
    <Button color="primary" />
    {/* @ts-expect-error -- 'brand' is registered by no theme in this program */}
    <Button color="brand" />
  </>
)

const light = createTheme(lightTheme, {
  palette: { primary: { main: '#0a7a5a' } },
  radii: { md: '10px' },
})
const brand = createTheme(darkTheme, {
  palette: {
    brand: { main: '#0a7a5a', light: '#3d9b80', dark: '#075640', contrastText: '#ffffff' },
  },
})
const sized = createTheme(darkTheme, {
  sizes: { xl: { paddingTop: 2, paddingBottom: 2, paddingLeft: 4, paddingRight: 4, fontSize: 2 } },
})
const charted = { ...darkTheme, chart: { grid: '#222222' } }
const themes = defineThemes({ light }, {})
const pill = defineThemes({ light }, {
  Tabs: { variants: [{ props: { variant: 'pill' }, style: { borderRadius: 999 } }] },
} as const)
const widget = defineThemes({ light }, { MyWidget: { styleOverrides: { root: { padding: 8 } } } })

export const Providers = () => (
  <>
    <ThemeProvider>default</ThemeProvider>
    <ThemeProvider theme={darkTheme}>built-in</ThemeProvider>
    <ThemeProvider theme={light} defaults={{ size: 'sm' }}>
      values
    </ThemeProvider>
    <ThemeProvider theme={themes.light}>defined</ThemeProvider>
    {/* @ts-expect-error -- `palette.brand` is a key the built-in theme lacks */}
    <ThemeProvider theme={brand}>brand</ThemeProvider>
    {/* @ts-expect-error -- `sizes.xl` is a key the built-in theme lacks */}
    <ThemeProvider theme={sized}>sized</ThemeProvider>
    {/* @ts-expect-error -- `chart` is a key the built-in theme lacks */}
    <ThemeProvider theme={charted}>charted</ThemeProvider>
    {/* @ts-expect-error -- `pill` is no look of Tabs in the built-in theme */}
    <ThemeProvider theme={pill.light}>pill</ThemeProvider>
    {/* @ts-expect-error -- `MyWidget` is no component of the built-in theme */}
    <ThemeProvider theme={widget.light}>widget</ThemeProvider>
  </>
)
