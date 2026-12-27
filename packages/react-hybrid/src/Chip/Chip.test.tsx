import { darkTheme } from '@gild-ui/core/theme'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { drawing } from '#root/test/drawing'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { Chip } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

const parts = {
  root: { 'data-testid': 'chip' },
  body: { 'data-testid': 'body' },
  label: { 'data-testid': 'label' },
  icon: { 'data-testid': 'icon' },
  avatar: { 'data-testid': 'avatar' },
  deleteIcon: { 'data-testid': 'delete' },
}

const hex = (color: string) => color.toLowerCase()

// The keys of a border: one side's on the web, as jsdom computes it, the whole border's on a phone.
const width = platform.select({ web: 'borderTopWidth', native: 'borderWidth' })
const line = platform.select({ web: 'borderTopColor', native: 'borderColor' })

/** The element whose style holds the chip's text: the root on the web, which its texts inherit; the label on a phone. */
const textOf = (root: string, label: string) =>
  platform.painted(platform.select({ web: root, native: label }))

describe('Chip', () => {
  it('is a row the size of its content, filled with its colour, its label in the contrast text', () => {
    renderThemed(<Chip label="Tag" color="primary" slotProps={parts} />)
    expect(platform.hostName('chip')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.painted('chip').display).toBe(
      platform.select({ web: 'inline-flex', native: undefined })
    )
    expect(platform.painted('chip')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: 8,
      paddingLeft: 16,
      borderRadius: 9999,
      backgroundColor: hex(darkTheme.palette.primary.main),
      // A border as thick as an outlined chip's, in its fill: selecting a chip moves nothing.
      [width]: 1,
      [line]: hex(darkTheme.palette.primary.main),
      ...platform.select({ web: {}, native: { alignSelf: 'flex-start' } }),
    })
    expect(textOf('chip', 'label')).toMatchObject({
      color: hex(darkTheme.palette.primary.contrastText),
      fontSize: 14,
      lineHeight: 21,
    })
    expect(platform.hostName('body')).toBe(platform.select({ web: 'span', native: 'View' }))
    expect(platform.textOf('label')).toBe('Tag')
  })

  it('keeps the label on one line, cut with an ellipsis', () => {
    renderThemed(<Chip label="A long tag" slotProps={parts} />)
    expect(
      platform.select({
        web: platform.painted('label').textOverflow,
        native: platform.hostProps('label').numberOfLines,
      })
    ).toBe(platform.select<unknown>({ web: 'ellipsis', native: 1 }))
  })

  it('draws an outlined or a text chip in its colour, and in the theme text with no colour', () => {
    renderThemed(
      <>
        <Chip
          slotProps={{ root: { 'data-testid': 'outlined' } }}
          variant="outlined"
          color="error"
          label="Error"
        />
        <Chip
          variant="text"
          label="Plain"
          slotProps={{ root: { 'data-testid': 'text' }, label: { 'data-testid': 'plain' } }}
        />
        <Chip
          variant="outlined"
          label="Default"
          slotProps={{ root: { 'data-testid': 'default' } }}
        />
      </>
    )
    expect(platform.painted('outlined')).toMatchObject({
      backgroundColor: platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' }),
      [width]: 1,
      [line]: hex(darkTheme.palette.error.main),
    })
    expect(platform.painted('text')).toMatchObject({ [width]: 1 })
    expect(textOf('text', 'plain').color).toBe(hex(darkTheme.text.initial))
    expect(platform.painted('default')).toMatchObject({
      [line]: hex(String(darkTheme.border.default)),
    })
  })

  it('takes the shapes and the sizes of the theme', () => {
    renderThemed(
      <>
        <Chip
          slotProps={{ root: { 'data-testid': 'square' } }}
          shape="square"
          size="sm"
          label="Square"
        />
        <Chip
          slotProps={{ root: { 'data-testid': 'rounded' } }}
          shape="rounded"
          borderRadius="lg"
          label="Rounded"
        />
        <Chip slotProps={{ root: { 'data-testid': 'themed' } }} shape="rounded" label="Themed" />
      </>
    )
    expect(platform.painted('square')).toMatchObject({ borderRadius: 0, paddingTop: 4 })
    expect(platform.painted('rounded')).toMatchObject({ borderRadius: 16 })
    expect(platform.painted('themed')).toMatchObject({ borderRadius: 8 })
  })

  it('is a button with `onClick`, which a press calls', () => {
    const onClick = vi.fn()
    renderThemed(<Chip label="Press" onClick={onClick} slotProps={parts} aria-label="Press me" />)
    expect(platform.hostName('body')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('body')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { type: 'button', 'aria-label': 'Press me' },
        native: { role: 'button', 'aria-label': 'Press me' },
      })
    )
    platform.press('body')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('draws its icon, or its avatar a little into the padding in its place', () => {
    renderThemed(
      <>
        <Chip label="Icon" icon="i" slotProps={parts} />
        <Chip
          label="Avatar"
          icon="i"
          avatar="A"
          size="sm"
          slotProps={{ avatar: { 'data-testid': 'avatar' }, icon: { 'data-testid': 'no-icon' } }}
        />
      </>
    )
    expect(platform.textOf('icon')).toBe('i')
    expect(platform.painted('avatar')).toMatchObject({ marginInlineStart: -3, flexShrink: 0 })
    expect(platform.textOf('avatar')).toBe('A')
  })

  it('deletes through its control, named by `deleteLabel`, and by Backspace and Delete on its body', () => {
    const onDelete = vi.fn()
    renderThemed(<Chip label="Gone" onDelete={onDelete} deleteLabel="Remove" slotProps={parts} />)
    expect(platform.hostName('delete')).toBe(
      platform.select({ web: 'button', native: 'Pressable' })
    )
    expect(platform.hostProps('delete')).toMatchObject({ 'aria-label': 'Remove' })
    expect(
      platform.hostProps('body')[platform.select({ web: 'tabindex', native: 'tabIndex' })]
    ).toBe(platform.select<unknown>({ web: '0', native: 0 }))
    expect(platform.painted('delete')).toMatchObject({
      opacity: 0.7,
      borderRadius: platform.select<unknown>({ web: '50%', native: 9999 }),
    })
    // Its glyph is the text's size: on a phone it is pressed over a fingertip round it.
    const glyph = lengthInPoints(darkTheme.fontSizes[darkTheme.sizes.md.fontSize])
    expect(platform.pressArea('delete', glyph, glyph)).toEqual(
      platform.select({ web: { width: glyph, height: glyph }, native: { width: 44, height: 44 } })
    )
    platform.press('delete')
    platform.key('body', 'Backspace')
    platform.key('body', 'Delete')
    platform.key('body', 'Enter')
    // A phone's views report no keys: its control is how a chip is deleted.
    expect(onDelete).toHaveBeenCalledTimes(platform.select({ web: 3, native: 1 }))
  })

  it("draws its delete icon in the chip's colour: inherited on the web, from the chip's scope on a phone", () => {
    renderThemed(<Chip label="Tag" color="primary" onDelete={() => {}} slotProps={parts} />)
    expect(platform.select({ web: undefined, native: drawing('delete')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.palette.primary.contrastText })
    )
  })

  it('takes a default delete label from the theme, and ignores the keys with nothing to delete', () => {
    const onClick = vi.fn()
    renderThemed(<Chip label="Keys" onClick={onClick} slotProps={parts} />)
    platform.key('body', 'Backspace')
    expect(onClick).not.toHaveBeenCalled()

    renderThemed(
      <Chip
        label="Themed"
        onDelete={() => {}}
        slotProps={{ deleteIcon: { 'data-testid': 'themed-delete' } }}
      />,
      { ...darkTheme, components: { Chip: { defaultProps: { deleteLabel: 'Delete' } } } }
    )
    expect(platform.hostProps('themed-delete')).toMatchObject({ 'aria-label': 'Delete' })
  })

  it('is half opaque, out of the pointer and its controls off, when disabled', () => {
    const onClick = vi.fn()
    const onDelete = vi.fn()
    renderThemed(
      <Chip label="Off" disabled onClick={onClick} onDelete={onDelete} slotProps={parts} />
    )
    expect(platform.painted('chip')).toMatchObject({ opacity: 0.5, pointerEvents: 'none' })
    // The platform's pressable takes `disabled` itself, and calls nothing while it holds.
    platform.select({
      web: () => {
        platform.press('body')
        platform.press('delete')
      },
      native: () => {},
    })()
    expect(platform.hostProps('body').disabled).toBe(
      platform.select<unknown>({ web: '', native: true })
    )
    expect(platform.hostProps('delete').disabled).toBe(
      platform.select<unknown>({ web: '', native: true })
    )
    expect(onClick).not.toHaveBeenCalled()
    expect(onDelete).not.toHaveBeenCalled()
  })

  it('takes the space props, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: { Chip: { styleOverrides: { root: { opacity: 0.4 } } } },
    }
    renderThemed(
      <>
        <Chip label="Spaced" m={1} style={faint} slotProps={{ root: { 'data-testid': 'chip' } }} />
        <Chip label="Themed" slotProps={{ root: { 'data-testid': 'themed' } }} />
      </>,
      theme
    )
    expect(platform.painted('chip')).toMatchObject({ margin: 8, opacity: 0.5 })
    expect(platform.painted('themed')).toMatchObject({ opacity: 0.4 })
  })
})
