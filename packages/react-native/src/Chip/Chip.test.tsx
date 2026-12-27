import { render } from '@testing-library/react'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Typography } from '../Typography'
import { drawn, forgetDrawings } from '../testing/svg'
import { call, hostProps, hostsOf, painted, pressArea } from '#root/vitest.react-native'
import { Chip } from '.'

// The font sizes in points, as a phone holds them: the theme writes them with px().
const fontSizes = darkTheme.fontSizes.map(lengthInPoints)

vi.mock('../platform/svg', () => import('../testing/svg'))

/** A length of the theme in points, as the binding reads it. */
const points = (length: string | number) => Number.parseFloat(String(length))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const parts = {
  body: { 'data-testid': 'body' },
  label: { 'data-testid': 'label' },
  icon: { 'data-testid': 'icon' },
  avatar: { 'data-testid': 'avatar' },
  deleteIcon: { 'data-testid': 'delete' },
}

describe('Chip', () => {
  afterEach(forgetDrawings)

  it('is a filled pill of the default color, its label one line of the contrast text', () => {
    renderThemed(
      <Chip data-testid="chip" label="Design" slotProps={{ root: { 'data-testid': 'root' } }} />
    )
    const size = darkTheme.sizes.md
    expect(painted('root')).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      borderRadius: 9999,
      paddingTop: points(darkTheme.space[size.paddingTop]),
      paddingLeft: points(darkTheme.space[size.paddingLeft]),
      gap: points(darkTheme.space[1]),
      backgroundColor: darkTheme.palette.default.main,
      // A border as thick as an outlined chip's, in its fill: selecting a chip moves nothing.
      borderWidth: points(darkTheme.borderWidths.thin),
      borderColor: darkTheme.palette.default.main,
    })
    // `data-testid` names the body, the element the user works.
    expect(document.querySelector('[data-host="View"][data-testid="chip"]')).not.toBeNull()
    expect(hostProps('chip').role).toBeUndefined()
    const label = hostsOf('Text').find((props) => props.children === 'Design')!
    expect(label).toMatchObject({ numberOfLines: 1, ellipsizeMode: 'tail' })
    expect(painted(label)).toMatchObject({
      color: darkTheme.palette.default.contrastText,
      fontSize: fontSizes[size.fontSize],
      lineHeight: fontSizes[size.fontSize] * 1.5,
    })
    expect(document.querySelector('[data-host="Pressable"]')).toBeNull()
  })

  it('outlines an outlined chip in its color, rounds a rounded one, and dims a disabled one', () => {
    renderThemed(
      <Chip
        label="x"
        variant="outlined"
        color="primary"
        shape="rounded"
        borderRadius="lg"
        disabled
        slotProps={{ root: { 'data-testid': 'root' }, ...parts }}
      />
    )
    expect(painted('root')).toMatchObject({
      backgroundColor: 'transparent',
      borderWidth: points(darkTheme.borderWidths.thin),
      borderStyle: 'solid',
      borderColor: darkTheme.palette.primary.main,
      borderRadius: points(darkTheme.radii.lg),
      opacity: 0.5,
      pointerEvents: 'none',
    })
    expect(painted('label').color).toBe(darkTheme.palette.primary.main)
  })

  it('keeps the box of a text chip, its line not drawn, in the text of the theme', () => {
    renderThemed(
      <Chip label="x" variant="text" slotProps={{ root: { 'data-testid': 'root' }, ...parts }} />
    )
    expect(painted('root').borderColor).toBe('transparent')
    expect(painted('label').color).toBe(darkTheme.text.initial)
  })

  it('is a button given onClick, which a press calls', () => {
    const onClick = vi.fn()
    renderThemed(<Chip label="Open" onClick={onClick} slotProps={parts} />)
    expect(document.querySelector('[data-host="Pressable"][data-testid="body"]')).not.toBeNull()
    expect(hostProps('body')).toMatchObject({ role: 'button', disabled: false })
    expect(painted('body')).toMatchObject({ flexDirection: 'row', minWidth: 0 })
    call('body', 'onPress', { type: 'press' })
    expect(onClick).toHaveBeenCalledWith({ type: 'press' })
  })

  it('takes an icon or an avatar, the avatar in place of the icon', () => {
    renderThemed(<Chip label="x" icon={<Typography>i</Typography>} slotProps={parts} />)
    expect(painted('icon').flexShrink).toBe(0)
    renderThemed(
      <Chip
        label="y"
        size="sm"
        icon={<Typography>i</Typography>}
        avatar={<Typography>A</Typography>}
        slotProps={{ ...parts, icon: { 'data-testid': 'hidden-icon' } }}
      />
    )
    expect(painted('avatar').marginStart).toBe(-0.25 * fontSizes[darkTheme.sizes.sm.fontSize])
    expect(() => hostProps('hidden-icon')).toThrow()
  })

  it('deletes through its control, named by deleteLabel, in the text of the chip', () => {
    const onDelete = vi.fn()
    renderThemed(
      <Chip
        label="Tag"
        color="secondary"
        onDelete={onDelete}
        deleteLabel="Remove Tag"
        slotProps={parts}
      />
    )
    expect(hostProps('delete')).toMatchObject({
      role: 'button',
      'aria-label': 'Remove Tag',
      disabled: false,
    })
    expect(painted('delete')).toMatchObject({ borderRadius: 9999, opacity: 0.7 })
    expect(drawn('Svg')[0]).toMatchObject({
      width: fontSizes[darkTheme.sizes.md.fontSize],
      color: darkTheme.palette.secondary.contrastText,
    })
    call('delete', 'onPress', { type: 'press' })
    expect(onDelete).toHaveBeenCalledWith({ type: 'press' })
    // Its glyph is drawn as small as the text, and pressed over a fingertip round it.
    const glyph = fontSizes[darkTheme.sizes.md.fontSize]
    expect(pressArea('delete', glyph, glyph)).toEqual({ width: 44, height: 44 })
  })

  it('takes its defaults from the theme', () => {
    const themes = defineThemes(
      { light: darkTheme },
      { Chip: { defaultProps: { variant: 'outlined', color: 'secondary', deleteLabel: 'Remove' } } }
    )
    renderThemed(
      <Chip
        label="x"
        onDelete={() => {}}
        slotProps={{ root: { 'data-testid': 'root' }, ...parts }}
      />,
      themes.light
    )
    expect(painted('root').borderColor).toBe(darkTheme.palette.secondary.main)
    expect(hostProps('delete')['aria-label']).toBe('Remove')
  })

  it('puts its style and space props on the root, and aria-* on the body', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 }, slot: { opacity: 0.25 } })
    const themes = defineThemes(
      { light: darkTheme },
      { Chip: { styleOverrides: { label: { letterSpacing: 1 } } } }
    )
    renderThemed(
      <Chip
        label="x"
        style={sheet.own}
        className="ignored"
        m={2}
        aria-describedby="hint"
        slotProps={{
          ...parts,
          root: { 'data-testid': 'root' },
          body: { 'data-testid': 'body', style: sheet.slot },
        }}
      />,
      themes.light
    )
    expect(painted('root')).toMatchObject({ opacity: 0.5, margin: points(darkTheme.space[2]) })
    expect(hostProps('root')).not.toHaveProperty('className')
    expect(hostProps('body')['aria-describedby']).toBe('hint')
    expect(painted('body').opacity).toBe(0.25)
    expect(painted('label').letterSpacing).toBe(1)
  })
})
