import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { Button } from '../Button'
import { ButtonGroup, ButtonGroupContext } from '.'

const { tight } = StyleSheet.create({ tight: { padding: 4 } })
const { primary } = darkTheme.palette
const lower = (color: string) => color.toLowerCase()
const px = (length: string | number) => Number.parseFloat(String(length))
const radius = px(darkTheme.radii.md)
const thin = px(darkTheme.borderWidths.thin)
const transparent = platform.select({ web: 'rgba(0, 0, 0, 0)', native: 'transparent' })

/** The radii of an element's corners, from its start edge's top: its own drawn values. */
const corners = (testId: string) => {
  const painted = platform.painted(testId)
  return [
    painted.borderStartStartRadius,
    painted.borderStartEndRadius,
    painted.borderEndStartRadius,
    painted.borderEndEndRadius,
  ]
}

/** The colour of the seam on the start edge of a button in a row: the logical edge of each platform. */
const startEdge = (testId: string) =>
  platform.painted(testId)[
    platform.select({ web: 'borderInlineStartColor', native: 'borderStartColor' })
  ]

/** Three buttons, with a test id each. */
const three = (
  <>
    <Button data-testid="first">One</Button>
    <Button data-testid="middle">Two</Button>
    <Button data-testid="last">Three</Button>
  </>
)

describe('ButtonGroup', () => {
  it('is a group, a row as wide as its buttons', () => {
    renderThemed(<ButtonGroup data-testid="group">{three}</ButtonGroup>)
    expect(platform.hostName('group')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.hostProps('group').role).toBe('group')
    expect(platform.painted('group')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'inline-flex', flexDirection: 'row' },
        native: { flexDirection: 'row', alignSelf: 'flex-start' },
      })
    )
  })

  it('gives its buttons its variant, outlined by default, its colour, size and disabled', () => {
    renderThemed(
      <>
        <ButtonGroup>
          <Button data-testid="outlined" />
        </ButtonGroup>
        <ButtonGroup variant="contained" color="secondary" size="lg" disabled>
          <Button data-testid="contained" />
        </ButtonGroup>
      </>
    )
    expect(platform.painted('outlined')).toMatchObject({
      backgroundColor: transparent,
      borderColor: lower(primary.main),
    })
    const { paddingTop } = darkTheme.sizes.lg
    expect(platform.painted('contained')).toMatchObject({
      backgroundColor: lower(darkTheme.palette.secondary.main),
      paddingTop: px(darkTheme.space[paddingTop]),
    })
    expect(platform.hostProps('contained')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { disabled: '' },
        native: { disabled: true },
      })
    )
  })

  it('lets a button keep its own props', () => {
    renderThemed(
      <ButtonGroup variant="text">
        <Button data-testid="own" variant="contained" />
      </ButtonGroup>
    )
    expect(platform.painted('own').backgroundColor).toBe(lower(primary.main))
  })

  it('rounds the outer corners of a row on its start and end sides, and squares the inner ones', () => {
    renderThemed(<ButtonGroup>{three}</ButtonGroup>)
    expect(corners('first')).toEqual([radius, 0, radius, 0])
    expect(corners('middle')).toEqual([0, 0, 0, 0])
    expect(corners('last')).toEqual([0, radius, 0, radius])
  })

  it('collapses the doubled border into one seam on the start edge of each next button', () => {
    renderThemed(<ButtonGroup>{three}</ButtonGroup>)
    expect(platform.painted('first').marginInlineStart ?? 0).toBe(0)
    expect(platform.painted('middle').marginInlineStart).toBe(-thin)
    // An outlined button's own border is the seam: the next one's start edge is not drawn again.
    expect(startEdge('last')).toBe(transparent)
  })

  it('stacks a column, rounded at the top and the bottom with its own radius, the seams on top', () => {
    renderThemed(
      <ButtonGroup data-testid="group" orientation="vertical" borderRadius="sm" variant="contained">
        {three}
      </ButtonGroup>
    )
    const small = px(darkTheme.radii.sm)
    expect(platform.painted('group').flexDirection).toBe('column')
    expect(corners('first')).toEqual([small, small, 0, 0])
    expect(corners('last')).toEqual([0, 0, small, small])
    expect(platform.painted('middle')).toMatchObject({
      marginTop: -thin,
      borderTopColor: lower(primary.dark),
    })
  })

  it('draws a dark seam between contained buttons and a translucent one between text buttons', () => {
    renderThemed(
      <>
        <ButtonGroup variant="contained">
          <Button />
          <Button data-testid="contained" />
        </ButtonGroup>
        <ButtonGroup variant="text" color="secondary">
          <Button />
          <Button data-testid="text" />
        </ButtonGroup>
      </>
    )
    expect(startEdge('contained')).toBe(lower(primary.dark))
    // A translucent colour: `rgba()` on a phone, a mix of the colour on the web.
    expect(startEdge('text')).toMatch(/^(rgba|color)\(/)
  })

  it('rounds a lone button on all its corners', () => {
    renderThemed(
      <ButtonGroup>
        <Button data-testid="only" />
      </ButtonGroup>
    )
    expect(corners('only')).toEqual([radius, radius, radius, radius])
  })

  it('places the children of a fragment, and skips what draws nothing', () => {
    renderThemed(
      <ButtonGroup>
        {null}
        <>
          <Button data-testid="first" />
          {false}
          <Button data-testid="middle" />
        </>
        {undefined}
        <Button data-testid="last" />
      </ButtonGroup>
    )
    expect(corners('first')).toEqual([radius, 0, radius, 0])
    expect(corners('middle')).toEqual([0, 0, 0, 0])
    expect(corners('last')).toEqual([0, radius, 0, radius])
  })

  it('takes a text among its children as a place of its own', () => {
    renderThemed(
      <ButtonGroup data-testid="group">
        <Button data-testid="first" />
        or
      </ButtonGroup>
    )
    expect(corners('first')).toEqual([radius, 0, radius, 0])
    expect(platform.textOf('group')).toContain('or')
  })

  it('fills its container with `fullWidth`, its buttons sharing the width', () => {
    renderThemed(
      <ButtonGroup data-testid="group" fullWidth>
        <Button data-testid="first" />
        <Button />
      </ButtonGroup>
    )
    expect(platform.painted('group')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'flex', width: '100%' },
        native: { width: '100%', alignSelf: 'stretch' },
      })
    )
    expect(platform.painted('first')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { flexGrow: 1 },
        native: { flex: 1, width: '100%' },
      })
    )
  })

  it('gives its children the context of its defaults', () => {
    let seen: unknown
    function Reader() {
      return (
        <ButtonGroupContext.Consumer>
          {(value) => {
            seen = value
            return null
          }}
        </ButtonGroupContext.Consumer>
      )
    }
    renderThemed(
      <ButtonGroup size="sm">
        <Reader />
      </ButtonGroup>
    )
    expect(seen).toEqual({
      variant: 'outlined',
      color: undefined,
      size: 'sm',
      disabled: false,
      fullWidth: false,
    })
  })

  it('renders the element `as` names on the web, and takes the space props and `style`', () => {
    renderThemed(
      <ButtonGroup data-testid="group" as="section" m={1} style={tight} aria-label="Actions">
        {three}
      </ButtonGroup>
    )
    expect(platform.hostName('group')).toBe(platform.select({ web: 'section', native: 'View' }))
    expect(platform.painted('group')).toMatchObject({
      margin: px(darkTheme.space[1]),
      padding: 4,
    })
    expect(platform.hostProps('group')['aria-label']).toBe('Actions')
  })
})
