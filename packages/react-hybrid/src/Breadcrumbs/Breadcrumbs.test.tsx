import type { ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { drawing } from '../../test/drawing'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { BaseText } from '../base'
import { Link } from '../Link'
import { styled } from '../style/styled'
import { Typography } from '../Typography'
import { Breadcrumbs } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.5 } })

// A text with no look of its own, which takes the trail's.
const Words = styled(BaseText)() as unknown as ComponentType<Record<string, unknown>>

const parts = {
  root: { 'data-testid': 'trail' },
  list: { 'data-testid': 'list' },
  collapsed: { 'data-testid': 'more' },
}

const crumbs = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <Link key={index} href={`/${index}`} data-testid={`crumb-${index}`}>
      {`C${index}`}
    </Link>
  ))

/** The test id of the element the keyboard's focus is on: none on a phone, whose focus is the screen reader's. */
const focused = () => document.activeElement?.getAttribute('data-testid') ?? undefined

describe('Breadcrumbs', () => {
  it('is a navigation landmark holding a list of its crumbs, a separator between two', () => {
    renderThemed(
      <Breadcrumbs aria-label="Trail" slotProps={parts}>
        {crumbs(3)}
        {'not an element'}
      </Breadcrumbs>
    )
    expect(platform.hostName('trail')).toBe(platform.select({ web: 'nav', native: 'View' }))
    expect(platform.hostProps('trail')).toMatchObject({
      'aria-label': 'Trail',
      ...platform.select({ web: {}, native: { role: 'navigation' } }),
    })
    expect(platform.hostName('list')).toBe(platform.select({ web: 'ol', native: 'View' }))
    expect(platform.painted('list')).toMatchObject({
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
    })
    expect(platform.textOf('list')).toBe('C0/C1/C2')
  })

  it('draws a separator in the trail colour and type, apart from the crumbs', () => {
    renderThemed(
      <Breadcrumbs
        separator={<Words data-testid="separator">-</Words>}
        typography="h6"
        slotProps={{ ...parts, separator: { 'data-testid': 'box' } }}
      >
        {crumbs(2)}
      </Breadcrumbs>
    )
    expect(platform.painted('separator')).toMatchObject({
      color: darkTheme.text.secondary.toLowerCase(),
      ...platform.select({ web: {}, native: { fontSize: 14, fontWeight: 600 } }),
    })
    expect(platform.painted('box')).toMatchObject({ marginInlineStart: 8, marginInlineEnd: 8 })
    expect(platform.hostProps('box')).toMatchObject({
      'aria-hidden': platform.select<unknown>({ web: 'true', native: true }),
    })
    expect(platform.painted('trail')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { fontSize: 14, fontWeight: 600 },
        native: {},
      })
    )
  })

  it('collapses past `maxItems` to a button named by `expandLabel`, which shows them all', () => {
    renderThemed(
      <Breadcrumbs maxItems={3} expandLabel="Show the path" slotProps={parts}>
        {crumbs(5)}
      </Breadcrumbs>
    )
    expect(platform.textOf('list')).toBe('C0//C4')
    expect(platform.hostName('more')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('more')).toMatchObject({ 'aria-label': 'Show the path' })
    expect(platform.painted('more')).toMatchObject({
      borderRadius: 4,
      backgroundColor: darkTheme.background.paper.toLowerCase(),
      paddingLeft: 4,
    })
    platform.press('more')
    expect(platform.textOf('list')).toBe('C0/C1/C2/C3/C4')
    // The button is gone: on the web the focus moves to the trail's first link.
    expect(focused()).toBe(platform.select({ web: 'crumb-0', native: undefined }))
  })

  it("draws the button's icon in the trail's colour: inherited on the web, from the trail's scope on a phone", () => {
    renderThemed(
      <Breadcrumbs maxItems={3} color="secondary" slotProps={parts}>
        {crumbs(5)}
      </Breadcrumbs>
    )
    expect(platform.select({ web: undefined, native: drawing('more')[0].props.color })).toBe(
      platform.select({ web: undefined, native: darkTheme.text.secondary })
    )
  })

  it('shows as many as it is told before and after the button, and its own icon in it', () => {
    function Dots() {
      return <Typography>...</Typography>
    }
    renderThemed(
      <Breadcrumbs
        maxItems={4}
        itemsBeforeCollapse={2}
        itemsAfterCollapse={2}
        slots={{ collapsedIcon: Dots }}
        slotProps={parts}
      >
        {crumbs(6)}
      </Breadcrumbs>
    )
    expect(platform.textOf('list')).toBe('C0/C1/.../C4/C5')
  })

  it('takes its defaults from the theme, a style and the looks of the theme', () => {
    const theme = {
      ...darkTheme,
      components: {
        Breadcrumbs: {
          defaultProps: { separator: '>', color: 'primary' as const, maxItems: 2 },
          styleOverrides: { root: { opacity: 0.4 } },
        },
      },
    }
    renderThemed(
      <>
        <Breadcrumbs slotProps={parts} style={faint}>
          {crumbs(2)}
        </Breadcrumbs>
        <Breadcrumbs slotProps={{ root: { 'data-testid': 'themed' } }}>{crumbs(3)}</Breadcrumbs>
      </>,
      theme
    )
    expect(platform.textOf('list')).toBe('C0>C1')
    expect(platform.painted('trail')).toMatchObject({ opacity: 0.5 })
    expect(platform.painted('themed')).toMatchObject({ opacity: 0.4 })
    // Collapsed: the first, the button, the last.
    expect(platform.textOf('themed')).toBe('C0>>C2')
  })
})
