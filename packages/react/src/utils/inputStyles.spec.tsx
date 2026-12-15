import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ThemeProvider } from '../theme/ThemeProvider'
import { darkTheme, type Theme } from '@gild-ui/shared/theme/themes'
import { createTheme } from '@gild-ui/core/theme'
import { Autocomplete } from '../Autocomplete'
import { NativeSelect } from '../NativeSelect'
import { NumberInput } from '../NumberInput'
import { Select } from '../Select'
import { TextInput } from '../TextInput'
import { MenuItem } from '../MenuItem'
import { toPx } from './test/toPx'

// The inputs share one least width, from the theme, and an instance's own minWidth wins.

const withTheme = (theme: Theme) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>
  }

// The frame of each: a test id of the field itself is on its input, so the frames take theirs from
// `slotProps.root`; Select's root is its trigger, the frame itself.
const frame = (id: string) => ({ slotProps: { root: { 'data-testid': id } } })
const inputs = (props: { minWidth?: string } = {}) => (
  <>
    <TextInput {...frame('text')} aria-label="t" {...props} />
    <NativeSelect {...frame('native')} options={[{ value: 'a', label: 'A' }]} {...props} />
    <Select data-testid="select" aria-label="s" {...props}>
      <MenuItem value="a">A</MenuItem>
    </Select>
    <NumberInput {...frame('number')} aria-label="n" {...props} />
    <Autocomplete {...frame('auto')} options={['a']} aria-label="a" {...props} />
  </>
)
const ids = ['text', 'native', 'select', 'number', 'auto']

describe('input least width', () => {
  it('is 12rem on every input by default', () => {
    render(inputs(), { wrapper: withTheme(darkTheme) })
    for (const id of ids) expect(screen.getByTestId(id)).toHaveStyle({ minWidth: toPx('12rem') })
  })

  it('is what the theme sets', () => {
    const theme = createTheme(darkTheme, { defaults: { inputMinWidth: '9rem' } })
    render(inputs(), { wrapper: withTheme(theme) })
    for (const id of ids) expect(screen.getByTestId(id)).toHaveStyle({ minWidth: toPx('9rem') })
  })

  it('is overridden by a minWidth of the instance', () => {
    render(inputs({ minWidth: '5rem' }), { wrapper: withTheme(darkTheme) })
    for (const id of ids) expect(screen.getByTestId(id)).toHaveStyle({ minWidth: toPx('5rem') })
  })
})

describe('input affordance icons', () => {
  it.each(['sm', 'md', 'lg'] as const)(
    'are the icon size of the field size, in the color of the field: %s',
    (size) => {
      render(
        <>
          <NativeSelect options={[{ value: 'a', label: 'A' }]} size={size} color="error" />
          <Select aria-label="s" size={size} color="error">
            <MenuItem value="a">A</MenuItem>
          </Select>
          <Autocomplete
            options={['a']}
            aria-label="a"
            size={size}
            color="error"
            clearLabel="Clear"
            defaultValue="a"
          />
        </>,
        { wrapper: withTheme(darkTheme) }
      )
      const glyphs = [...document.querySelectorAll('svg')]
      expect(glyphs).toHaveLength(4)
      for (const glyph of glyphs) {
        expect(glyph).toHaveStyle({
          width: toPx(darkTheme.icon[size]),
          height: toPx(darkTheme.icon[size]),
        })
        expect(glyph).toHaveStyle({ color: darkTheme.palette.error.main })
      }
    }
  )
})
