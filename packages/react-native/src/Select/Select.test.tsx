import { act, render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { PortalHost } from '../Portal'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { MenuItem } from '../MenuItem'
import { call, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Select } from '.'
import type { SelectProps } from '.'

type Measure = (x: number, y: number, width: number, height: number) => void

/** A native view where the platform measured it in the window. */
const measured = (x: number, y: number, width: number, height: number) => ({
  measureInWindow: vi.fn((callback: Measure) => callback(x, y, width, height)),
})

const renderThemed = (ui: React.ReactNode) =>
  render(
    <ThemeProvider theme={darkTheme}>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>
  )

const parts = {
  value: { 'data-testid': 'value' },
  valueArea: { 'data-testid': 'area' },
  valueGhost: { 'data-testid': 'ghost' },
  listbox: { 'data-testid': 'listbox' },
}

const field = (props: Partial<SelectProps> = {}, children?: React.ReactNode) => (
  <Select aria-label="Platform" data-testid="field" slotProps={parts} {...props}>
    {children ?? [
      <MenuItem key="web" value="web">
        Web
      </MenuItem>,
      <MenuItem key="android" value="android">
        Android
      </MenuItem>,
      <MenuItem key="ios" value="ios">
        iOS
      </MenuItem>,
    ]}
  </Select>
)

const press = (host: Record<string, unknown> | string) => act(() => call(host, 'onPress', {}))
const isOpen = () => document.querySelector('[data-testid="listbox"]') !== null
const valueText = () => document.querySelector('[data-testid="value"]')?.textContent
/** The options now in the list: the last render of each. */
const options = () => {
  const all = hostsOf('Pressable').filter((props) => props.role === 'option')
  return all.slice(all.findLastIndex((props) => props.id === all[0].id))
}
const pressOption = (label: string) => {
  const texts = Array.from(
    document.querySelectorAll('[data-testid="listbox"] [data-host="Pressable"]'),
    (row) => row.textContent
  )
  press(options()[texts.indexOf(label)])
}

describe('Select', () => {
  it('is a combobox field showing its placeholder, its list closed', () => {
    renderThemed(field({ placeholder: 'Pick a platform' }))
    expect(hostProps('field')).toMatchObject({
      role: 'combobox',
      'aria-expanded': false,
      'aria-label': 'Platform',
    })
    expect(painted('field')).toMatchObject({
      flexDirection: 'row',
      alignSelf: 'flex-start',
      backgroundColor: darkTheme.background.terminal,
    })
    expect(valueText()).toBe('Pick a platform')
    expect(painted('value')).toMatchObject({ color: darkTheme.palette.primary.main })
    expect(hostProps('value').numberOfLines).toBe(1)
    // The ghost stack holds every label and the placeholder, unseen and of no height.
    expect(hostProps('ghost')['aria-hidden']).toBe(true)
    expect(painted('ghost')).toMatchObject({ height: 0, opacity: 0 })
    expect(document.querySelector('[data-testid="ghost"]')?.textContent).toBe(
      'WebAndroidiOSPick a platform'
    )
    expect(isOpen()).toBe(false)
  })

  it('opens on a press, chooses one option, and closes', () => {
    const onChange = vi.fn()
    const onOpen = vi.fn()
    const onClose = vi.fn()
    renderThemed(field({ onChange, onOpen, onClose }))
    expect(valueText()).toBe('\u200B')
    press('field')
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(hostProps('field')['aria-expanded']).toBe(true)
    expect(painted('field')).toMatchObject({ borderColor: darkTheme.palette.primary.main })
    expect(hostProps('listbox')).toMatchObject({ role: 'list', 'aria-label': 'Platform' })
    expect(options().map((row) => row['aria-selected'])).toEqual([false, false, false])
    expect(String(options()[0].id)).toMatch(/-listbox-option-0$/)
    pressOption('Android')
    expect(onChange).toHaveBeenCalledWith('android')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(isOpen()).toBe(false)
    expect(valueText()).toBe('Android')
    press('field')
    expect(options()[1]['aria-selected']).toBe(true)
    // A press of the field again closes it.
    press('field')
    expect(isOpen()).toBe(false)
  })

  it('chooses several with multiple, keeping the list open, in option order', () => {
    const onChange = vi.fn()
    renderThemed(field({ multiple: true, onChange }))
    press('field')
    // A phone's list has no word for several chosen: each option says it is selected.
    expect(hostProps('listbox')).not.toHaveProperty('aria-multiselectable')
    pressOption('iOS')
    pressOption('Web')
    expect(isOpen()).toBe(true)
    expect(valueText()).toBe('Web, iOS')
    expect(options().map((row) => row['aria-selected'])).toEqual([true, false, true])
    pressOption('Web')
    expect(onChange.mock.calls).toEqual([[['ios']], [['ios', 'web']], [['ios']]])
  })

  it('follows a controlled value and open state', () => {
    const onChange = vi.fn()
    const onClose = vi.fn()
    renderThemed(field({ value: 'ios', open: true, onChange, onClose }))
    expect(valueText()).toBe('iOS')
    expect(isOpen()).toBe(true)
    pressOption('Web')
    expect(onChange).toHaveBeenCalledWith('web')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(valueText()).toBe('iOS')
    expect(isOpen()).toBe(true)
  })

  it('opens under the field, at least as wide as it, on its own surface; a press away closes it', () => {
    const onClose = vi.fn()
    renderThemed(field({ defaultOpen: true, bg: 'paper', borderRadius: 'md', onClose }))
    act(() => call('field', 'ref', measured(40, 100, 200, 30)))
    act(() =>
      call('field', 'onLayout', { nativeEvent: { layout: { x: 0, y: 0, width: 200, height: 30 } } })
    )
    const layer = hostsOf('View').findLast((props) => typeof props.ref === 'function')!
    act(() => call(layer, 'ref', measured(0, 20, 400, 780)))
    // The list is laid out, 220 x 120: placed under the field, in the layer's coordinates.
    const positioner = hostsOf('View').findLast(
      (props) => typeof props.onLayout === 'function' && typeof props.ref !== 'function'
    )!
    act(() =>
      call(positioner, 'onLayout', {
        nativeEvent: { layout: { x: 0, y: 0, width: 220, height: 120 } },
      })
    )
    const placed = hostsOf('View').findLast((props) => painted(props).top !== undefined)!
    expect(painted(placed)).toMatchObject({ position: 'absolute', top: 110, left: 40 })
    const surface = hostsOf('View').findLast((props) => painted(props).minWidth === 200)!
    expect(painted(surface)).toMatchObject({
      backgroundColor: darkTheme.background.paper,
      // The phone's theme is numbers: the radius md is 8 points.
      borderRadius: 8,
      padding: 0,
    })
    // The surface draws the list's shadow, so it does not clip (iOS would draw none); the view inside
    // it cuts the list off to the field's corners.
    expect(painted(surface)).toMatchObject({ elevation: 8 })
    expect(painted(surface).overflow).toBeUndefined()
    const clip = hostsOf('View').findLast((props) => painted(props).overflow === 'hidden')!
    expect(painted(clip)).toMatchObject({ borderRadius: 8 })
    const backdrop = hostsOf('Pressable').findLast((props) => props['aria-hidden'] === true)!
    press(backdrop)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(isOpen()).toBe(false)
  })

  it('shows renderValue in place of the labels', () => {
    renderThemed(field({ defaultValue: 'web', renderValue: (value) => `Chosen: ${String(value)}` }))
    expect(valueText()).toBe('Chosen: web')
  })

  it('sizes to its value with autoWidth, and accepts native and name', () => {
    renderThemed(field({ autoWidth: true, native: true, name: 'platform', defaultValue: 'ios' }))
    expect(document.querySelector('[data-testid="ghost"]')).toBeNull()
    expect(valueText()).toBe('iOS')
    expect(hostProps('field').role).toBe('combobox')
  })

  it('takes its look, its icon and its style', () => {
    const sheet = StyleSheet.create({ tight: { padding: 0 } })
    const { rerender } = renderThemed(
      field({
        variant: 'outlined',
        borderRadius: 'md',
        textColor: 'secondary',
        fullWidth: true,
        error: true,
        size: 'sm',
        iconName: 'menu',
        iconProps: { 'data-testid': 'icon' } as never,
        style: sheet.tight,
        m: 2,
      })
    )
    expect(painted('field')).toMatchObject({
      borderWidth: 1,
      borderColor: darkTheme.palette.error.main,
      borderRadius: 8,
      width: '100%',
      margin: 16,
      padding: 0,
    })
    expect(hostProps('field')['aria-invalid']).toBe(true)
    expect(painted('value')).toMatchObject({ color: darkTheme.text.secondary })
    expect(hostProps('icon')).toBeDefined()
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>{field({ variant: 'underline' })}</PortalHost>
      </ThemeProvider>
    )
    expect(painted('field')).toMatchObject({ borderBottomWidth: 1 })
    expect(painted('field')).not.toHaveProperty('borderRadius')
    rerender(
      <ThemeProvider theme={darkTheme}>
        <PortalHost>{field({ variant: 'text' })}</PortalHost>
      </ThemeProvider>
    )
    expect(painted('field')).toMatchObject({ backgroundColor: 'transparent' })
  })

  it('lets a row keep its own colors, and renders what is not an option as it is', () => {
    renderThemed(
      field({ defaultOpen: true }, [
        null,
        <MenuItem key="web" value="web" textColor="disabled">
          Web
        </MenuItem>,
        <MenuItem key="none">No value</MenuItem>,
        <MenuItem key="two" value={2}>
          Two
        </MenuItem>,
      ])
    )
    // The row with no value is drawn as it is, with no id of the list's.
    expect(options().map((row) => typeof row.id)).toEqual(['string', 'undefined', 'string'])
    expect(String(options()[2].id)).toMatch(/-option-1$/)
    expect(document.querySelector('[data-testid="listbox"]')?.textContent).toContain('No value')
  })

  it('is disabled: faded, and a press opens nothing', () => {
    const onOpen = vi.fn()
    renderThemed(field({ disabled: true, onOpen }))
    expect(hostProps('field')['aria-disabled']).toBe(true)
    expect(painted('field')).toMatchObject({ opacity: 0.5 })
    press('field')
    expect(onOpen).not.toHaveBeenCalled()
    expect(isOpen()).toBe(false)
  })

  it('is named by the label of its FormControl, and takes its state', () => {
    renderThemed(
      <FormControl required size="sm" color="secondary">
        <FormLabel>Platform</FormLabel>
        {field({ 'aria-label': undefined })}
      </FormControl>
    )
    const labelled = hostProps('field')['aria-labelledby']
    expect(typeof labelled).toBe('string')
    expect(hostProps('field')['aria-required']).toBe(true)
    expect(painted('value')).toMatchObject({ color: darkTheme.palette.secondary.main })
    renderThemed(field({ labelId: 'mine', 'data-testid': 'other' }))
    expect(hostProps('other')['aria-labelledby']).toBe('mine')
  })
})
