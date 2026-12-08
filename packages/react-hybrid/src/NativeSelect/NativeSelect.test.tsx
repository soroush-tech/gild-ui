import { act, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { call, hostsOf } from '../../../react-native/vitest.react-native'
import { platform } from '../../test/platform'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { FormLabel } from '../FormLabel'
import { ThemeProvider } from '../ThemeProvider'
import { NativeSelect, type NativeSelectProps } from '.'

/** Renders under the dark theme, which a `rerender` keeps. */
const mount = (ui: ReactNode) =>
  render(ui, {
    wrapper: ({ children }) => <ThemeProvider theme={darkTheme}>{children}</ThemeProvider>,
  })

const OPTIONS = [
  { value: 'apple', label: 'Apple' },
  { value: 3, label: 'Three' },
]

const parts = {
  root: { 'data-testid': 'root' },
  select: { 'data-testid': 'value' },
  icon: { 'data-testid': 'icon' },
}

const field = (props: Partial<NativeSelectProps> = {}) => (
  <NativeSelect options={OPTIONS} data-testid="field" slotProps={parts} {...props} />
)

/** An attribute of the web, or a prop of a phone's host, as a string. */
const attribute = (testId: string, name: string) => {
  const value = platform.hostProps(testId)[name]
  return value === undefined ? undefined : String(value)
}

/** Chooses an option: the browser's change to its value on the web, a press of the field and the option at its index on a phone. */
const choose = (index: number, value: string) =>
  platform.select({
    web: () => fireEvent.change(screen.getByTestId('field'), { target: { value } }),
    native: () => {
      platform.press('field')
      const option = hostsOf('Pressable').find(
        (props) => props.role === 'option' && String(props.id).endsWith(`-option-${index}`)
      )!
      act(() => {
        call(option, 'onPress', { nativeEvent: {}, isDefaultPrevented: () => false })
      })
    },
  })()

describe('NativeSelect', () => {
  it("is the browser's select on the web, and a select's field on a phone", () => {
    mount(field({ 'aria-label': 'Fruit', defaultValue: 'apple' }))
    expect(platform.hostName('field')).toBe(platform.select({ web: 'select', native: 'Pressable' }))
    expect(attribute('field', 'aria-label')).toBe('Fruit')
    expect(platform.textOf('field')).toContain('Apple')
    platform.select({
      web: () => {
        expect((screen.getByTestId('field') as HTMLSelectElement).value).toBe('apple')
        expect(platform.hostName('root')).toBe('div')
        expect(platform.hostName('icon')).toBe('svg')
      },
      native: () => {
        expect(attribute('field', 'role')).toBe('combobox')
        // The `select` slot is the value the field shows.
        expect(platform.textOf('value')).toBe('Apple')
      },
    })()
  })

  it('gives back the value of the chosen option, a number a number', () => {
    const onChange = vi.fn()
    mount(field({ onChange }))
    choose(1, '3')
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('shows its placeholder while nothing is chosen', () => {
    mount(field({ placeholder: 'Pick' }))
    platform.select({
      web: () => {
        const placeholder = screen.getByText('Pick') as HTMLOptionElement
        expect([placeholder.value, placeholder.disabled, placeholder.hidden]).toEqual([
          '',
          true,
          true,
        ])
        expect((screen.getByTestId('field') as HTMLSelectElement).value).toBe('')
      },
      native: () => expect(platform.textOf('value')).toBe('Pick'),
    })()
  })

  it('is controlled by `value`', () => {
    const onChange = vi.fn()
    mount(field({ value: 3, onChange }))
    choose(0, 'apple')
    expect(onChange).toHaveBeenCalledWith('apple')
    expect(platform.textOf('field')).toContain('Three')
    platform.select({
      web: () => expect((screen.getByTestId('field') as HTMLSelectElement).value).toBe('3'),
      native: () => expect(platform.textOf('value')).toBe('Three'),
    })()
  })

  it('takes the state of its FormControl, and the name and description of `selectProps`', () => {
    mount(
      <FormControl error required disabled>
        <FormLabel data-testid="label">Fruit</FormLabel>
        <NativeSelect options={OPTIONS} data-testid="field" name="fruit" />
        <FormHelperText data-testid="help">Ripe ones</FormHelperText>
      </FormControl>
    )
    platform.select({
      web: () => {
        const select = screen.getByTestId('field') as HTMLSelectElement
        expect([select.name, select.required, select.disabled]).toEqual(['fruit', true, true])
        expect(attribute('field', 'aria-describedby')).toBe(attribute('help', 'id'))
        expect(attribute('label', 'for')).toBe(select.id)
      },
      native: () => {
        expect(attribute('field', 'aria-labelledby')).toBe(attribute('label', 'id'))
        expect(attribute('field', 'aria-invalid')).toBe('true')
        expect(platform.hostProps('field').disabled).toBe(true)
      },
    })()
  })

  it('is named by `selectProps` when it has no name of its own, and described by its own first', () => {
    const { unmount } = mount(
      field({
        selectProps: {
          'aria-label': 'Fruit',
          'aria-labelledby': 'heading',
          'aria-describedby': 'note',
        },
      })
    )
    expect(attribute('field', 'aria-label')).toBe('Fruit')
    expect(attribute('field', 'aria-labelledby')).toBe('heading')
    expect(attribute('field', 'aria-describedby')).toBe(
      platform.select({ web: 'note', native: undefined })
    )
    unmount()
    mount(
      field({
        'aria-labelledby': 'own',
        'aria-describedby': 'mine',
        selectProps: { 'aria-labelledby': 'heading' },
      })
    )
    expect(attribute('field', 'aria-labelledby')).toBe('own')
    expect(attribute('field', 'aria-describedby')).toBe(
      platform.select({ web: 'mine', native: undefined })
    )
  })

  it('draws its frame in the variant, color and size given', () => {
    mount(field({ variant: 'outlined', color: 'secondary', textColor: 'secondary', size: 'sm' }))
    expect(platform.painted(platform.select({ web: 'root', native: 'field' }))).toMatchObject({
      borderColor: darkTheme.palette.secondary.light.toLowerCase(),
    })
  })
})
