// One theme file for both packages: the app's themes, with their component looks checked against the
// `ThemeComponents` of `@gild-ui/react`, registered once, type `@gild-ui/vue` as they type the web's.
import { useTheme } from '@gild-ui/vue/useTheme'
import { configure } from '@gild-ui/vue/engine'
import { StyleSheet, type ThemeComponents } from '@gild-ui/vue'
import type { ButtonProps } from '@gild-ui/vue/Button'
import { themes } from '../shared/themes'

export const grid = (): string => useTheme().value.chart.grid
export const setup = () => configure({ serverTheme: themes.light })
export const sheet = StyleSheet.create((theme) => ({ box: { color: theme.chart.grid } }))

export const brand: ButtonProps = { color: 'brand' }
// @ts-expect-error -- 'brnad' is not a color of the registered themes
export const misspelt: ButtonProps = { color: 'brnad' }

// The looks of Vue's own components are checked by its `ThemeComponents` too.
export const looks = {
  Button: { defaultProps: { color: 'brand' }, styleOverrides: { label: { opacity: 0.9 } } },
} satisfies ThemeComponents
// @ts-expect-error -- `labl` is no slot of Button
export const badSlot = { Button: { styleOverrides: { labl: {} } } } satisfies ThemeComponents
