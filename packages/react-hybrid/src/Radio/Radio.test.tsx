import { createElement, useState } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { controls } from '#root/test/controls'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { FormControl } from '../FormControl'
import { FormLabel } from '../FormLabel'
import { View } from '../View'
import { Radio } from '.'

const { palette, text, control } = darkTheme
const hex = (color: string) => color.toLowerCase()
const { padded } = StyleSheet.create({ padded: { paddingTop: 6 } })

/** Whether the custom icon of this test id is shown: its box, by the root's selectors on the web, by its own style on a phone. */
const isShown = (testId: string) => controls.around(testId).display !== 'none'

/** The state a screen reader is told: the input's on the web, `aria-checked` on a phone. */
const told = (testId: string) =>
  platform.select({
    web: () => (document.querySelector(`[data-testid="${testId}"]`) as HTMLInputElement).checked,
    native: () => platform.hostProps(testId)['aria-checked'],
  })()

/** Custom icons of a radio, by its name, whose box a test reads. */
const icons = (name: string) => ({
  icon: <View data-testid={`${name}-off`} />,
  checkedIcon: <View data-testid={`${name}-on`} />,
})

describe('Radio', () => {
  it('is a hidden radio in a label on the web, and a pressable radio on a phone', () => {
    renderThemed(
      <Radio data-testid="pear" slotProps={{ label: { 'data-testid': 'label' } }}>
        Pear
      </Radio>
    )
    expect(platform.hostName('pear')).toBe(platform.select({ web: 'input', native: 'Pressable' }))
    expect(platform.hostProps('pear')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'radio' },
        native: { role: 'radio', 'aria-checked': false },
      })
    )
    expect(platform.textOf('label')).toBe('Pear')
  })

  it('is chosen on a press, tells it with the target of an input, and a second press does nothing', () => {
    const onChange = vi.fn()
    renderThemed(
      <Radio
        data-testid="pear"
        name="fruit"
        value="pear"
        id="pear"
        onChange={onChange}
        {...icons('pear')}
      />
    )
    expect([isShown('pear-off'), isShown('pear-on')]).toEqual([true, false])
    platform.press('pear')
    expect(told('pear')).toBe(true)
    expect([isShown('pear-off'), isShown('pear-on')]).toEqual([false, true])
    expect(onChange.mock.calls[0][0].target).toMatchObject({
      checked: true,
      name: 'fruit',
      value: 'pear',
      id: 'pear',
    })
    platform.press('pear')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(told('pear')).toBe(true)
  })

  it('unchecks the others of its `name` on the web; on a phone each keeps its own state', () => {
    renderThemed(
      <>
        <Radio data-testid="a" name="fruit" value="a" {...icons('a')} />
        <Radio data-testid="b" name="fruit" value="b" {...icons('b')} />
      </>
    )
    platform.press('a')
    platform.press('b')
    expect([told('a'), told('b')]).toEqual(
      platform.select({ web: [false, true], native: [true, true] })
    )
    expect(isShown('a-on')).toBe(platform.select({ web: false, native: true }))
  })

  it('makes a group of the value the app holds, with `checked`', () => {
    function Group() {
      const [fruit, setFruit] = useState('a')
      return ['a', 'b'].map((each) => (
        <Radio
          key={each}
          data-testid={each}
          name="pick"
          value={each}
          checked={fruit === each}
          onChange={() => setFruit(each)}
        >
          {each}
        </Radio>
      ))
    }
    renderThemed(<Group />)
    expect([told('a'), told('b')]).toEqual([true, false])
    platform.press('b')
    expect([told('a'), told('b')]).toEqual([false, true])
  })

  it('takes the attributes of `inputProps` on its element with the role', () => {
    renderThemed(
      <Radio
        data-testid="pear"
        aria-label="Pear"
        inputProps={{ 'aria-describedby': 'hint', tabIndex: -1 }}
        slotProps={{ input: { 'aria-details': 'more' } }}
      />
    )
    expect(platform.hostProps('pear')).toMatchObject({
      'aria-label': 'Pear',
      'aria-details': 'more',
    })
    expect(platform.hostProps('pear')['aria-describedby']).toBe(
      platform.select({ web: 'hint', native: undefined })
    )
    expect(platform.hostProps('pear').tabindex).toBe(
      platform.select({ web: '-1', native: undefined })
    )
  })

  it('takes its state from its FormControl, and is named by its FormLabel', () => {
    renderThemed(
      <FormControl id="size" disabled size="sm" textColor="info">
        <FormLabel>Size</FormLabel>
        <Radio data-testid="pear" slotProps={{ icon: { 'data-testid': 'icon' } }} />
      </FormControl>
    )
    expect(platform.hostProps('pear')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { id: 'size', disabled: '' },
        native: { disabled: true, 'aria-labelledby': 'size-label' },
      })
    )
    expect(platform.painted('icon').width).toBe(16)
  })

  it("draws its label in the field text color, else in the theme's, whatever its color", () => {
    renderThemed(
      <>
        <Radio color="success" slotProps={{ label: { 'data-testid': 'own' } }}>
          Own
        </Radio>
        <Radio textColor="warning" slotProps={{ label: { 'data-testid': 'text' } }}>
          Text
        </Radio>
      </>
    )
    expect(platform.painted('own').color).toBe(hex(text.initial))
    expect(platform.painted('text').color).toBe(hex(text.warning))
  })

  it('gives a custom icon on the web control.track unchecked, and its palette color chosen', () => {
    renderThemed(<Radio color="success" {...icons('pear')} />)
    platform.select({
      web: () => {
        expect(platform.painted('pear-off').color).toBe(hex(control.track))
        expect(platform.painted('pear-on').color).toBe(hex(palette.success.main))
      },
      // A phone's view inherits no color: its drawings are given theirs.
      native: () => {},
    })()
  })

  it("takes its color from the theme's defaultProps when it has none", () => {
    renderThemed(<Radio checked {...icons('fig')} />, {
      ...darkTheme,
      components: { Radio: { defaultProps: { color: 'info' } } },
    })
    platform.select({
      web: () => expect(platform.painted('fig-on').color).toBe(hex(palette.info.main)),
      native: () => expect(isShown('fig-on')).toBe(true),
    })()
  })

  it('takes `style` on its root, and the style props', () => {
    renderThemed(
      <Radio
        data-testid="pear"
        style={padded}
        mt={1}
        slotProps={{ root: { 'data-testid': 'root' } }}
      />
    )
    expect(platform.painted(platform.select({ web: 'root', native: 'pear' }))).toMatchObject({
      paddingTop: 6,
      marginTop: 8,
    })
  })

  it('takes the looks of `theme.components.Radio`: its input too on the web, which a phone has not', () => {
    const theme = {
      ...darkTheme,
      components: {
        Radio: { styleOverrides: { root: { opacity: 0.5 }, input: { cursor: 'wait' } } },
      },
    }
    renderThemed(
      <Radio data-testid="pear" slotProps={{ root: { 'data-testid': 'root' } }} />,
      theme
    )
    expect(platform.painted(platform.select({ web: 'root', native: 'pear' }))).toMatchObject({
      opacity: 0.5,
    })
    expect(
      platform.select({ web: () => platform.painted('pear').cursor, native: () => 'none' })()
    ).toBe(platform.select({ web: 'wait', native: 'none' }))
  })

  it('renders on a server', () => {
    expect(platform.renderToString(createElement(Radio, { children: 'Pear' }))).toContain('Pear')
  })
})
