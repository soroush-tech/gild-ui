import { createRef, type ComponentType } from 'react'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { styled } from '../style/styled'
import { focusSliderInput, SliderInput, type SliderInputProps } from '.'

const Thumb = styled(SliderInput, { label: 'Thumb' })({
  position: 'absolute',
  opacity: 0,
}) as unknown as ComponentType<SliderInputProps & Record<string, unknown>>

const handlers = () => ({ onKey: vi.fn(), onValue: vi.fn() })

describe('SliderInput', () => {
  it('is a range input on the web, and a view a phone adjusts', () => {
    const ref = createRef<HTMLInputElement>()
    renderThemed(
      <Thumb
        {...handlers()}
        ref={ref}
        data-testid="thumb"
        index={1}
        value={30}
        min={0}
        max={100}
        step={5}
        name="volume"
        id="volume"
        aria-label="Volume"
        aria-labelledby="label"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={30}
        aria-valuetext="30 percent"
      />
    )
    expect(platform.hostName('thumb')).toBe(platform.select({ web: 'input', native: 'View' }))
    expect(platform.hostProps('thumb')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'range', value: '30', min: '0', max: '100', step: '5', name: 'volume' },
        native: {
          accessibilityRole: 'adjustable',
          accessible: true,
          nativeID: 'volume',
          'aria-valuenow': 30,
          accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
        },
      })
    )
    expect(platform.hostProps('thumb')).toMatchObject({
      'aria-label': 'Volume',
      'aria-labelledby': 'label',
      'aria-valuetext': '30 percent',
    })
    expect(platform.painted('thumb')).toMatchObject({ position: 'absolute', opacity: 0 })
    expect(ref.current?.tagName).toBe(platform.select({ web: 'INPUT', native: undefined }))
  })

  it('tells the keys that move a thumb, and a phone screen reader steps as the up and down arrows', () => {
    const { onKey, onValue } = handlers()
    renderThemed(
      <Thumb
        onKey={onKey}
        onValue={onValue}
        data-testid="thumb"
        index={2}
        value={3}
        min={0}
        max={9}
        step={1}
      />
    )
    platform.select({
      web: () => {
        platform.keyDown('thumb', 'ArrowRight')
        platform.keyDown('thumb', 'a')
      },
      native: () => {
        platform.screenReaderAction('thumb', 'increment')
        platform.screenReaderAction('thumb', 'decrement')
      },
    })()
    expect(onKey.mock.calls.map(([index, key, shiftKey]) => [index, key, shiftKey])).toEqual(
      platform.select({
        web: [[2, 'ArrowRight', false]],
        native: [
          [2, 'ArrowUp', false],
          [2, 'ArrowDown', false],
        ],
      })
    )
  })

  it('tells a value set on the web input, which a phone has not', () => {
    const { onKey, onValue } = handlers()
    renderThemed(
      <Thumb
        onKey={onKey}
        onValue={onValue}
        data-testid="thumb"
        index={0}
        value={3}
        min={0}
        max={9}
        step="any"
      />
    )
    platform.type('thumb', '7')
    expect(onValue.mock.calls.map(([index, value]) => [index, value])).toEqual(
      platform.select({ web: [[0, 7]], native: [] })
    )
  })

  it('takes no step while disabled', () => {
    renderThemed(
      <Thumb
        {...handlers()}
        data-testid="thumb"
        index={0}
        value={3}
        min={0}
        max={9}
        step={1}
        disabled
      />
    )
    expect(platform.hostProps('thumb')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { 'aria-disabled': true, accessibilityActions: [] },
      })
    )
  })

  it('is named on a phone by `accessibilityLabel` when it has no `aria-label`', () => {
    renderThemed(
      <Thumb
        {...handlers()}
        data-testid="thumb"
        index={0}
        value={3}
        min={0}
        max={9}
        step={1}
        accessibilityLabel="Price"
      />
    )
    expect(platform.hostProps('thumb')['aria-label']).toBe(
      platform.select({ web: undefined, native: 'Price' })
    )
  })

  it('takes the focus on the web, where a phone has nothing to focus', () => {
    const ref = createRef<HTMLInputElement>()
    renderThemed(
      <Thumb
        {...handlers()}
        ref={ref}
        data-testid="thumb"
        index={0}
        value={3}
        min={0}
        max={9}
        step={1}
      />
    )
    focusSliderInput(ref.current)
    expect(platform.select({ web: document.activeElement === ref.current, native: true })).toBe(
      true
    )
  })
})
