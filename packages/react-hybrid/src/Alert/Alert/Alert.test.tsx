import type { ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { drawing } from '#root/test/drawing'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '../..'
import { BaseText } from '#src/base'
import { styled } from '#src/style/styled'
import { Alert } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

// A text of the message with no look of its own, which takes the alert's.
const Words = styled(BaseText)() as unknown as ComponentType<Record<string, unknown>>

const parts = {
  icon: { 'data-testid': 'icon' },
  message: { 'data-testid': 'message' },
  action: { 'data-testid': 'action' },
  closeButton: { 'data-testid': 'close' },
}

const hex = (color: string) => color.toLowerCase()

/** The element whose style holds the alert's text: the root on the web, which its texts inherit; the text on a phone. */
const textOf = (root: string, text: string) =>
  platform.painted(platform.select({ web: root, native: text }))

// The keys of a border: one side's on the web, as jsdom computes it, the whole border's on a phone.
const width = platform.select({ web: 'borderTopWidth', native: 'borderWidth' })
const line = platform.select({ web: 'borderTopColor', native: 'borderColor' })

describe('Alert', () => {
  it('is a row of its icon and its message, tinted with its severity, its text the theme text', () => {
    renderThemed(
      <Alert data-testid="alert" slotProps={parts}>
        <Words data-testid="words">Saved</Words>
      </Alert>
    )
    expect(platform.hostName('alert')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.hostProps('alert')).toMatchObject({ role: 'alert', 'aria-live': 'assertive' })
    expect(platform.painted('alert')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 16,
      paddingTop: 8,
      paddingLeft: 16,
      borderRadius: 0,
    })
    // A tint of the severity's `main`: the web's colour of a fraction of it, a phone's `rgba()`.
    expect(String(platform.painted('alert').backgroundColor)).toMatch(
      platform.select({ web: /^color\(srgb .* \/ 0\.15\)$/, native: /^rgba\(.*, 0\.15\)$/ })
    )
    expect(textOf('alert', 'words')).toMatchObject({
      color: hex(darkTheme.text.initial),
      fontSize: 14,
      lineHeight: 21,
    })
    expect(platform.hostProps('icon')).toMatchObject({
      'aria-hidden': platform.select<unknown>({ web: 'true', native: true }),
    })
    expect(platform.textOf('message')).toBe('Saved')
  })

  it('is filled in the contrast text, or outlined, and a polite status', () => {
    renderThemed(
      <>
        <Alert
          data-testid="filled"
          severity="success"
          variant="contained"
          role="status"
          slotProps={{ icon: { 'data-testid': 'filled-icon' } }}
        >
          <Words data-testid="filled-words">Done</Words>
        </Alert>
        <Alert data-testid="outlined" severity="error" variant="outlined" icon={false}>
          Failed
        </Alert>
      </>
    )
    expect(platform.hostProps('filled')).toMatchObject({ role: 'status', 'aria-live': 'polite' })
    expect(platform.painted('filled')).toMatchObject({
      backgroundColor: hex(darkTheme.palette.success.main),
    })
    expect(textOf('filled', 'filled-words').color).toBe(hex(darkTheme.palette.success.contrastText))
    expect(platform.painted('outlined')).toMatchObject({
      [width]: 1,
      [line]: hex(darkTheme.palette.error.main),
    })
    expect(platform.textOf('outlined')).toBe('Failed')
  })

  it('draws the severity icon in its colour, a quarter larger than the text, or the one it is given', () => {
    renderThemed(
      <>
        <Alert severity="warning" slotProps={parts}>
          Careful
        </Alert>
        <Alert icon={<Words data-testid="own">!</Words>}>Own</Alert>
      </>
    )
    expect(platform.painted('icon')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { color: hex(darkTheme.palette.warning.main), fontSize: 17.5 },
        native: { paddingTop: 8 },
      })
    )
    expect(platform.textOf('own')).toBe('!')
  })

  it('draws an action, and a close control named by `closeLabel` that calls `onClose`', () => {
    const onClose = vi.fn()
    renderThemed(
      <Alert onClose={onClose} closeLabel="Close" action="Undo" slotProps={parts}>
        Deleted
      </Alert>
    )
    expect(platform.hostName('close')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('close')).toMatchObject({ 'aria-label': 'Close' })
    expect(platform.painted('close')).toMatchObject({
      opacity: 0.8,
      paddingTop: 8,
      borderRadius: platform.select<unknown>({ web: '50%', native: 9999 }),
    })
    expect(platform.painted('action')).toMatchObject({ flexDirection: 'row', flexShrink: 0 })
    expect(platform.textOf('action')).toBe('Undo')
    // Its glyph in its padding: on a phone it is pressed over a fingertip round them.
    const side = lengthInPoints(darkTheme.fontSizes[1]) + 16
    expect(platform.pressArea('close', side, side)).toEqual(
      platform.select({ web: { width: side, height: side }, native: { width: 44, height: 44 } })
    )
    platform.press('close')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("draws its icon in the severity's colour and its close icon in the text's: inherited on the web, from scopes on a phone", () => {
    renderThemed(
      <Alert severity="error" onClose={() => {}} slotProps={parts}>
        Failed
      </Alert>
    )
    expect(platform.select({ web: undefined, native: drawing('icon')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.palette.error.main })
    )
    expect(platform.select({ web: undefined, native: drawing('close')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.text.initial })
    )
  })

  it('takes its defaults from the theme', () => {
    const theme = {
      ...darkTheme,
      components: {
        Alert: {
          defaultProps: {
            severity: 'error' as const,
            variant: 'contained' as const,
            closeLabel: 'Dismiss',
            borderRadius: 'md' as const,
          },
        },
      },
    }
    renderThemed(
      <Alert data-testid="alert" onClose={() => {}} slotProps={parts}>
        Themed
      </Alert>,
      theme
    )
    expect(platform.painted('alert')).toMatchObject({
      backgroundColor: hex(darkTheme.palette.error.main),
      borderRadius: 8,
    })
    expect(platform.hostProps('close')).toMatchObject({ 'aria-label': 'Dismiss' })
  })

  it('takes the space props, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: { Alert: { styleOverrides: { root: { opacity: 0.4 } } } },
    }
    renderThemed(
      <>
        <Alert data-testid="alert" m={1} style={faint}>
          Spaced
        </Alert>
        <Alert data-testid="themed">Themed</Alert>
      </>,
      theme
    )
    expect(platform.painted('alert')).toMatchObject({ margin: 8, opacity: 0.5 })
    expect(platform.painted('themed')).toMatchObject({ opacity: 0.4 })
    expect(platform.hostProps('alert')).not.toHaveProperty('severity')
  })
})
