import { screen } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import type { StyleTheme } from '../engine/styleEngine'
import { cardBracketStyles, cardVariantStyles } from './Card.styles'
import { Card } from '.'

const { faint, wide } = StyleSheet.create({ faint: { opacity: 0.5 }, wide: { marginTop: 4 } })

const parts = {
  icon: { 'data-testid': 'icon' },
  title: { 'data-testid': 'title' },
  caption: { 'data-testid': 'caption' },
}

/** The elements the card holds, after its content: on both runs the platform's elements are in the document. */
const elementsIn = (testId: string) => screen.getByTestId(testId).children.length

// The style functions read lengths as numbers, as a phone's binding hands them.
const theme = { ...darkTheme, space: { ...darkTheme.space, 1: 8 } } as unknown as StyleTheme

describe('Card', () => {
  it('is a Paper column of its content, in the paper variant', () => {
    renderThemed(<Card data-testid="card">content</Card>)
    expect(platform.hostName('card')).toBe(platform.select({ web: 'div', native: 'View' }))
    expect(platform.painted('card')).toMatchObject({
      flexDirection: 'column',
      padding: 16,
      backgroundColor: darkTheme.background.paper.toLowerCase(),
    })
    expect(platform.textOf('card')).toBe('content')
  })

  it('draws its icon, its title as an overline and its caption, before the content', () => {
    renderThemed(
      <Card data-testid="card" icon="add" title="Title" caption="Caption" slotProps={parts}>
        content
      </Card>
    )
    expect(platform.painted('icon')).toMatchObject({ width: 24, height: 24 })
    expect(platform.painted('title')).toMatchObject({
      color: darkTheme.text.primary.toLowerCase(),
      fontSize: 12,
      marginBottom: 8,
    })
    expect(platform.painted('caption')).toMatchObject({
      color: darkTheme.text.secondary.toLowerCase(),
      fontSize: 12,
      marginBottom: 40,
    })
    expect(platform.textOf('card')).toBe('TitleCaptioncontent')
  })

  it('renders a title that is no string as it is', () => {
    renderThemed(
      <Card data-testid="card" title={<span data-testid="own">Own</span>}>
        content
      </Card>
    )
    expect(platform.textOf('card')).toBe('Owncontent')
  })

  it('takes the props of its parts from the theme, the instance, then the slot', () => {
    const themed = {
      ...darkTheme,
      components: {
        Card: {
          defaultProps: {
            variant: 'bracketBox' as const,
            titleProps: { color: 'secondary' as const },
            captionProps: { mb: 1 as const },
            iconProps: { color: 'secondary' as const },
          },
        },
      },
    }
    renderThemed(
      <Card
        data-testid="card"
        icon="add"
        title="Title"
        caption="Caption"
        titleProps={{ mb: 2, style: faint }}
        iconProps={{ size: 'sm' }}
        slotProps={{ ...parts, title: { 'data-testid': 'title', style: wide } }}
      />,
      themed
    )
    expect(platform.painted('title')).toMatchObject({
      color: darkTheme.text.secondary.toLowerCase(),
      opacity: 0.5,
      marginTop: 4,
      marginBottom: 16,
    })
    expect(platform.painted('caption')).toMatchObject({ marginBottom: 8 })
    expect(platform.painted('icon')).toMatchObject({ width: 16 })
    expect(platform.painted('card')).toMatchObject({ borderTopLeftRadius: 0 })
  })

  it('draws two brackets on the corners of a bracketBox, after its content', () => {
    renderThemed(
      <>
        <Card data-testid="paper">content</Card>
        <Card data-testid="brackets" variant="bracketBox">
          content
        </Card>
      </>
    )
    expect(platform.painted('brackets')).toMatchObject({
      position: 'relative',
      borderTopLeftRadius: 0,
      borderBottomRightRadius: 0,
    })
    expect(elementsIn('brackets')).toBe(elementsIn('paper') + 2)
    expect(cardBracketStyles({ theme, corner: 'start' })).toMatchObject({
      position: 'absolute',
      width: 8,
      height: 8,
      borderColor: darkTheme.border.primary,
      borderTopWidth: 2,
      borderLeftWidth: 2,
      top: 0,
      left: 0,
      pointerEvents: 'none',
    })
    expect(cardBracketStyles({ theme, corner: 'end' })).toMatchObject({
      borderBottomWidth: 2,
      borderRightWidth: 2,
      bottom: 0,
      right: 0,
    })
  })

  it('fills an interactive card with the secondary background under the pointer', () => {
    renderThemed(<Card data-testid="card" variant="interactive" />)
    expect(platform.painted('card')).toMatchObject({
      backgroundColor: darkTheme.background.paper.toLowerCase(),
    })
    expect(JSON.stringify(cardVariantStyles({ theme, variant: 'interactive' }))).toContain(
      darkTheme.background.secondary
    )
  })

  it('takes a style, the style props of Paper and the looks of the theme', () => {
    const themed = {
      ...darkTheme,
      components: { Card: { styleOverrides: { root: { opacity: 0.4 } } } },
    }
    renderThemed(
      <>
        <Card data-testid="card" flexDirection="row" elevation={0} m={1} style={faint} />
        <Card data-testid="themed" />
      </>,
      themed
    )
    expect(platform.painted('card')).toMatchObject({
      flexDirection: 'row',
      margin: 8,
      opacity: 0.5,
    })
    expect(platform.painted('themed')).toMatchObject({ opacity: 0.4 })
    expect(platform.hostProps('card')).not.toHaveProperty('variant')
  })
})
