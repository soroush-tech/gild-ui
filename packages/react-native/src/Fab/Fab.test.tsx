import { createRef } from 'react'
import { act, render } from '@testing-library/react'
import { darkTheme, defineThemes } from '@gild-ui/core/theme'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { call, finger, hostProps, hostsOf, painted } from '#root/vitest.react-native'
import { Icon } from '../Icon'
import { drawn, forgetDrawings } from '../testing/svg'
import { Fab } from '.'

vi.mock('../platform/svg', () => import('../testing/svg'))

const renderThemed = (ui: React.ReactNode, theme = darkTheme) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>)

const { primary, secondary } = darkTheme.palette
const icon = <span data-testid="icon" />

describe('Fab', () => {
  it('is a contained circle as tall as an avatar, raised on a shadow', () => {
    renderThemed(
      <Fab data-testid="fab" aria-label="Add">
        {icon}
      </Fab>
    )
    expect(hostProps('fab')).toMatchObject({ role: 'button', 'aria-label': 'Add' })
    expect(painted('fab')).toMatchObject({
      backgroundColor: primary.main,
      height: 40,
      width: 40,
      minWidth: 40,
      borderRadius: 9999,
      paddingTop: 0,
      paddingLeft: 0,
      paddingRight: 0,
      shadowOffset: { width: 0, height: 3 },
      elevation: 6,
    })
    // Its icon is in a view, not a Text: inside a Text, iOS sets a view on the baseline, below the middle.
    expect(hostsOf('Text')).toHaveLength(0)
  })

  it("sets a circular fab's text, a character or a number, in the color of a contained button's label", () => {
    renderThemed(<Fab aria-label="Add">+</Fab>)
    expect(painted(hostsOf('Text').at(-1) ?? {})).toMatchObject({
      color: primary.contrastText,
      textTransform: 'uppercase',
    })
  })

  it('draws an icon of `color="inherit"` in its contrast color, circular or extended', () => {
    renderThemed(
      <>
        <Fab aria-label="Add" color="secondary">
          <Icon name="add" color="inherit" />
        </Fab>
        <Fab variant="extended" startIcon={<Icon name="close" color="inherit" />}>
          Edit
        </Fab>
      </>
    )
    expect(drawn('Svg').map((svg) => svg.color)).toEqual([
      darkTheme.palette.secondary.contrastText,
      darkTheme.palette.primary.contrastText,
    ])
    forgetDrawings()
  })

  it('is a pill with its icon and its label when extended', () => {
    renderThemed(
      <Fab
        data-testid="fab"
        variant="extended"
        startIcon={icon}
        slotProps={{ label: { 'data-testid': 'label' }, labelText: { 'data-testid': 'text' } }}
      >
        Compose
      </Fab>
    )
    expect(document.querySelector('[data-testid="icon"]')).not.toBeNull()
    expect(hostProps('text').children).toBe('Compose')
    expect(hostProps('label')).toBeDefined()
    expect(painted('fab')).toMatchObject({
      borderRadius: 9999,
      paddingLeft: 16,
      paddingRight: 24,
      maxWidth: '100%',
      gap: 12,
    })
    expect(painted('fab')).not.toHaveProperty('width')
  })

  it('draws a collapsed extended fab as its icon, its label naming it', () => {
    renderThemed(
      <>
        <Fab data-testid="fab" variant="extended" isCollapsed startIcon={icon}>
          Compose
        </Fab>
        <Fab data-testid="named" variant="extended" isCollapsed aria-label="Write" startIcon={icon}>
          Compose
        </Fab>
      </>
    )
    expect(hostProps('fab')['aria-label']).toBe('Compose')
    expect(painted('fab')).toMatchObject({ paddingLeft: 0, paddingRight: 0, gap: 0 })
    expect(hostProps('named')['aria-label']).toBe('Write')
    expect(document.body.textContent).not.toContain('Compose')
  })

  it('names a collapsed fab by a number label, and leaves the name of another label to the app', () => {
    renderThemed(
      <>
        <Fab data-testid="number" variant="extended" isCollapsed>
          {42}
        </Fab>
        <Fab data-testid="element" variant="extended" isCollapsed aria-labelledby="title">
          <span>Compose</span>
        </Fab>
        <Fab data-testid="unnamed" variant="extended" isCollapsed>
          <span>Compose</span>
        </Fab>
      </>
    )
    expect(hostProps('number')['aria-label']).toBe('42')
    expect(hostProps('element')['aria-label']).toBeUndefined()
    expect(hostProps('unnamed')['aria-label']).toBeUndefined()
  })

  it('is an extended fab with no icon', () => {
    renderThemed(
      <Fab data-testid="fab" variant="extended">
        Compose
      </Fab>
    )
    expect(hostsOf('View').filter((props) => props.testID === undefined)).toHaveLength(0)
    expect(document.body.textContent).toBe('Compose')
  })

  it('leaves out the icon of a circular fab, and its collapse', () => {
    renderThemed(
      <Fab data-testid="fab" isCollapsed startIcon={icon}>
        +
      </Fab>
    )
    expect(document.querySelector('[data-testid="icon"]')).toBeNull()
    expect(hostProps('fab')['aria-label']).toBeUndefined()
    expect(painted('fab')).toMatchObject({ width: 40, gap: 0 })
  })

  it('takes its color and size, and the defaults of the theme', () => {
    renderThemed(
      <Fab data-testid="fab" color="secondary" size="lg">
        +
      </Fab>
    )
    expect(painted('fab')).toMatchObject({ backgroundColor: secondary.main, height: 48 })
    const themes = defineThemes(
      { light: darkTheme },
      { Fab: { defaultProps: { variant: 'extended', color: 'secondary', size: 'sm' } } }
    )
    renderThemed(<Fab data-testid="themed">Go</Fab>, themes.light)
    expect(painted('themed')).toMatchObject({ backgroundColor: secondary.main, height: 32 })
  })

  it('is a button: a press, its pressed look, disabled', () => {
    const onClick = vi.fn()
    renderThemed(
      <>
        <Fab data-testid="fab" onClick={onClick}>
          +
        </Fab>
        <Fab data-testid="off" disabled>
          +
        </Fab>
      </>
    )
    call('fab', 'onPress', {})
    expect(onClick).toHaveBeenCalledOnce()
    act(() => finger.down('fab'))
    expect(painted('fab').backgroundColor).toBe(primary.dark)
    expect(hostProps('off')).toMatchObject({ disabled: true })
  })

  it('is placed by the screen, in a corner that follows the direction', () => {
    const sheet = StyleSheet.create({ corner: { position: 'absolute', end: 16, bottom: 16 } })
    renderThemed(
      <Fab data-testid="fab" style={sheet.corner} m={1}>
        +
      </Fab>
    )
    expect(painted('fab')).toMatchObject({ position: 'absolute', end: 16, bottom: 16, margin: 8 })
  })

  it('hands its ref to the button, and its root overrides before its style', () => {
    const ref = createRef<HTMLButtonElement>()
    const sheet = StyleSheet.create({ a: { opacity: 0.5 }, b: { opacity: 0.25 } })
    renderThemed(
      <Fab ref={ref} style={sheet.a} slotProps={{ root: { style: sheet.b, 'data-testid': 'fab' } }}>
        +
      </Fab>
    )
    expect(painted('fab').opacity).toBe(0.5)
    expect(hostsOf('Pressable').at(-1)?.ref).toBeDefined()
  })
})
