import { fireEvent, screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { adjustableProps } from './adjustable'
import { ControlRoot } from './ControlRoot'
import { pointerPreview } from './pointerPreview'
import { select } from './select'
import { withTarget } from './withTarget'

// The seams of the controls (Checkbox, Radio, Switch, Rating), each as a component uses it.
const Control = styled(ControlRoot, { label: 'Control' })()
const { quiet } = StyleSheet.create({ quiet: { opacity: 0.5 } })

describe('ControlRoot', () => {
  it('is a label around a hidden input on the web, and a pressable with the role on a phone', () => {
    renderThemed(
      <Control
        type="radio"
        isChecked={false}
        name="fruit"
        value="pear"
        id="pear"
        required
        data-testid="root"
        data-source-line="12"
        inputProps={{ 'data-testid': 'input', 'aria-describedby': 'hint', 'data-kind': 'fruit' }}
      >
        Pear
      </Control>
    )
    const role = platform.select({ web: 'input', native: 'input' })
    expect(platform.hostName(role)).toBe(platform.select({ web: 'input', native: 'Pressable' }))
    expect(platform.hostProps(role)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'radio', name: 'fruit', value: 'pear', id: 'pear', required: '' },
        native: { role: 'radio', 'aria-checked': false },
      })
    )
    expect(platform.hostProps(role)['aria-describedby']).toBe(
      platform.select({ web: 'hint', native: undefined })
    )
    expect(platform.hostProps(role)['data-kind']).toBe(
      platform.select({ web: 'fruit', native: undefined })
    )
    // The root's `data-*`: the label's attributes on the web, the pressable's `dataSet` on a phone.
    expect(
      platform.select({
        web: () => platform.hostProps('root')['data-source-line'],
        native: () => platform.hostProps('input').dataSet,
      })()
    ).toEqual(platform.select<unknown>({ web: '12', native: { sourceLine: '12' } }))
    expect(platform.select({ web: () => platform.hostName('root'), native: () => 'label' })()).toBe(
      'label'
    )
  })

  it('chooses a radio once on a press: a press on a chosen one calls `onPress` alone', () => {
    const onPress = vi.fn()
    const onChange = vi.fn()
    const target = { name: 'fruit', value: 'pear', id: 'pear' }
    const props = { type: 'radio', ...target, onPress, onChange } as const
    const testId = { inputProps: { 'data-testid': 'radio' } }
    /** A press of a pointer: a click with a position on the web. */
    const press = () =>
      platform.select({
        web: () => fireEvent.click(screen.getByTestId('radio'), { clientX: 3, clientY: 4 }),
        native: () => platform.press('radio'),
      })()
    const { rerender } = renderThemed(<Control {...props} {...testId} isChecked={false} />)
    press()
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0].target).toMatchObject({ checked: true, ...target })
    expect(onPress.mock.calls[0][0].target.value).toBe('pear')
    rerender(<Control {...props} {...testId} checked isChecked />)
    press()
    expect(onPress).toHaveBeenCalledTimes(2)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("takes a key's click on the web for no press: the input changes alone", () => {
    const onPress = vi.fn()
    const onChange = vi.fn()
    renderThemed(
      <Control
        type="checkbox"
        isChecked={false}
        onPress={onPress}
        onChange={onChange}
        inputProps={{ 'data-testid': 'box' }}
      />
    )
    platform.select({
      web: () => fireEvent.click(screen.getByTestId('box')),
      native: () => platform.press('box'),
    })()
    expect(onPress).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('is a switch that Enter toggles on the web, and tells a phone the role', () => {
    const onChange = vi.fn()
    const onKeyDown = vi.fn()
    renderThemed(
      <Control
        type="checkbox"
        role="switch"
        isChecked={false}
        onChange={onChange}
        inputProps={{ 'data-testid': 'switch', onKeyDown }}
      />
    )
    expect(platform.hostProps('switch').role).toBe('switch')
    platform.keyDown('switch', 'Enter')
    platform.keyDown('switch', 'a')
    expect(onChange).toHaveBeenCalledTimes(platform.select({ web: 1, native: 0 }))
    expect(onKeyDown).toHaveBeenCalledTimes(platform.select({ web: 2, native: 0 }))
  })

  it('names itself for the screen reader alone: a hidden text on the web, `aria-label` on a phone', () => {
    renderThemed(
      <Control
        type="radio"
        isChecked={false}
        label="Three stars"
        labelProps={{ className: 'own', style: quiet }}
        labelledBy="field-label"
        inputProps={{ 'data-testid': 'step' }}
        data-testid="root"
      />
    )
    expect(
      platform.select({ web: () => platform.textOf('root'), native: () => 'Three stars' })()
    ).toBe('Three stars')
    expect(platform.hostProps('step')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { 'aria-label': 'Three stars', 'aria-labelledby': 'field-label' },
      })
    )
  })

  it('hides its input and its name on the web, in the looks of the slots `input` and `text`', () => {
    const theme = {
      ...darkTheme,
      components: {
        Checkbox: { styleOverrides: { input: { cursor: 'wait' }, text: { color: '#ff0000' } } },
      },
    }
    renderThemed(
      <Control
        type="checkbox"
        isChecked
        themeName="Checkbox"
        label="All"
        labelProps={{ style: quiet }}
        inputProps={{ 'data-testid': 'input' }}
      />,
      theme
    )
    platform.select({
      web: () => {
        expect(platform.painted('input')).toMatchObject({
          position: 'absolute',
          width: 0,
          height: 0,
          opacity: 0,
          marginTop: 0,
          paddingTop: 0,
          pointerEvents: 'none',
          cursor: 'wait',
        })
        expect(getComputedStyle(screen.getByText('All'))).toMatchObject({
          position: 'absolute',
          width: '1px',
          height: '1px',
          marginTop: '-1px',
          paddingTop: '0px',
          borderTopWidth: '0px',
          overflowX: 'hidden',
          clip: 'rect(0px 0px 0px 0px)',
          whiteSpace: 'nowrap',
          color: 'rgb(255, 0, 0)',
          opacity: '0.5',
        })
      },
      // A phone has no input and no hidden text: the pressable is named.
      native: () => expect(platform.hostProps('input')['aria-label']).toBe('All'),
    })()
  })

  it('tells a press in and out on a phone, and is named by its own test id with no input id', () => {
    const onPressIn = vi.fn()
    const onPressOut = vi.fn()
    renderThemed(
      <Control
        type="checkbox"
        isChecked
        indeterminate
        disabled
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        data-testid="root"
        inputProps={{ 'aria-label': 'All' }}
      />
    )
    const role = platform.select({ web: 'root', native: 'root' })
    platform.pressIn(role)
    platform.pressOut(role)
    expect(onPressIn).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    expect(onPressOut).toHaveBeenCalledTimes(platform.select({ web: 0, native: 1 }))
    expect(platform.hostProps(role)).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: { 'aria-checked': 'mixed', 'aria-label': 'All', disabled: true },
      })
    )
  })
})

describe('withTarget', () => {
  it('gives an event of the same kind the target of an input', () => {
    const target = { value: 3, name: 'volume' }
    const event = platform.select<object>({
      web: { nativeEvent: new MouseEvent('click') },
      native: { nativeEvent: { locationX: 0 } },
    })
    const changed = withTarget<{ target: unknown; currentTarget: unknown; type?: string }>(
      event,
      target
    )
    expect(changed.target).toBe(target)
    expect(changed.currentTarget).toBe(target)
    expect(changed.type).toBe(platform.select({ web: 'click', native: undefined }))
    const plain = platform.select<object>({ web: new Event('change'), native: {} })
    expect(withTarget<{ target: unknown }>(plain, target).target).toBe(target)
  })
})

describe('select', () => {
  it("is this platform's value", () => {
    expect(select({ web: 'web', native: 'native' })).toBe(platform.platform)
  })
})

describe('adjustableProps', () => {
  it("makes a phone's screen reader step the value to the values given, none on the web", () => {
    const onChange = vi.fn()
    const props = adjustableProps({
      value: 2,
      min: 0,
      max: 3,
      text: 'two',
      increment: 3,
      decrement: undefined,
      onChange,
    })
    expect(props).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {},
        native: {
          accessibilityRole: 'adjustable',
          'aria-valuenow': 2,
          'aria-valuetext': 'two',
          accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
        },
      })
    )
    const act = props.onAccessibilityAction as
      | ((event: { nativeEvent: { actionName: string } }) => void)
      | undefined
    act?.({ nativeEvent: { actionName: 'increment' } })
    act?.({ nativeEvent: { actionName: 'decrement' } })
    expect(onChange.mock.calls.map(([, value]) => value)).toEqual(
      platform.select({ web: [], native: [3] })
    )
    expect(
      adjustableProps({ value: 0, min: 0, max: 1, disabled: true, onChange }).accessibilityActions
    ).toEqual(platform.select({ web: undefined, native: [] }))
  })
})

describe('pointerPreview', () => {
  it('follows the mouse along the row on the web, and a finger held on a step on a phone', () => {
    const onPreview = vi.fn()
    const onEnd = vi.fn()
    const preview = pointerPreview({ max: 4, precision: 1, onPreview, onEnd })
    const handlers = { ...preview.row, ...preview.step(3) } as Record<
      string,
      ((event: object) => void) | undefined
    >
    const row = {
      getBoundingClientRect: () => ({ left: 0, right: 80, width: 80 }),
      closest: () => null,
    }
    handlers.onMouseMove?.({ currentTarget: row, clientX: 50 })
    handlers.onPressIn?.({})
    handlers.onMouseLeave?.({})
    handlers.onPressOut?.({})
    expect(onPreview.mock.calls.map(([, value]) => value)).toEqual([3])
    expect(onEnd).toHaveBeenCalledTimes(1)
  })
})
