import { render } from '@testing-library/react'
import { darkTheme } from '@gild-ui/core/theme'
import { alpha } from '@umber-style/react-native'
import { StyleSheet } from '..'
import { ThemeProvider } from '../ThemeProvider'
import { Button } from '../Button'
import { hostProps, painted } from '../../vitest.react-native'
import { ButtonGroup, type ButtonGroupProps } from '.'

const renderThemed = (ui: React.ReactNode) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>)

const group = (props: Partial<ButtonGroupProps> = {}) =>
  renderThemed(
    <ButtonGroup data-testid="group" {...props}>
      <Button data-testid="first">One</Button>
      <Button data-testid="middle">Two</Button>
      <Button data-testid="last">Three</Button>
    </ButtonGroup>
  )

const { primary, secondary } = darkTheme.palette
const radius = 8

describe('ButtonGroup', () => {
  it('is a group, a row as wide as its buttons', () => {
    group({ 'aria-label': 'Actions' })
    expect(hostProps('group')).toMatchObject({ role: 'group', 'aria-label': 'Actions' })
    expect(painted('group')).toMatchObject({ flexDirection: 'row', alignSelf: 'flex-start' })
  })

  it('gives its buttons its variant, outlined by default', () => {
    group()
    expect(painted('first')).toMatchObject({
      backgroundColor: 'transparent',
      borderColor: primary.main,
    })
  })

  it('rounds the outer corners of a row on its start and end sides, and squares the inner ones', () => {
    group()
    expect(painted('first')).toMatchObject({
      borderTopStartRadius: radius,
      borderBottomStartRadius: radius,
      borderTopEndRadius: 0,
      borderBottomEndRadius: 0,
    })
    expect(painted('first')).not.toHaveProperty('marginStart')
    expect(painted('middle')).toMatchObject({ borderRadius: 0 })
    expect(painted('last')).toMatchObject({
      borderTopEndRadius: radius,
      borderBottomEndRadius: radius,
      borderTopStartRadius: 0,
      borderBottomStartRadius: 0,
    })
  })

  it('collapses the doubled border into one seam on the start edge of the next button', () => {
    group()
    for (const id of ['middle', 'last']) {
      expect(painted(id)).toMatchObject({ marginStart: -1, borderStartColor: 'transparent' })
    }
  })

  it('stacks a column, rounded at the top and the bottom with its own radius, the seams drawn', () => {
    group({ orientation: 'vertical', variant: 'contained', borderRadius: 'lg' })
    const lg = 16
    expect(painted('group')).toMatchObject({ flexDirection: 'column' })
    expect(painted('first')).toMatchObject({
      borderTopLeftRadius: lg,
      borderTopRightRadius: lg,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    })
    expect(painted('last')).toMatchObject({
      borderBottomLeftRadius: lg,
      borderTopLeftRadius: 0,
      marginTop: -1,
      borderTopColor: primary.dark,
    })
  })

  it('draws a translucent seam between text buttons', () => {
    group({ variant: 'text', color: 'secondary' })
    expect(painted('last').borderStartColor).toBe(alpha(secondary.main, 0.5))
  })

  it('rounds a lone button on all its corners', () => {
    renderThemed(
      <ButtonGroup>
        <Button data-testid="only">Only</Button>
      </ButtonGroup>
    )
    expect(painted('only')).toMatchObject({ borderRadius: radius })
  })

  it('gives its buttons its color, size, disabled and full width, which share the width', () => {
    group({ color: 'secondary', size: 'lg', disabled: true, fullWidth: true })
    expect(painted('group')).toMatchObject({ alignSelf: 'stretch' })
    expect(hostProps('first')).toMatchObject({ disabled: true })
    expect(painted('first')).toMatchObject({
      borderColor: secondary.main,
      paddingTop: 12,
      width: '100%',
      flex: 1,
    })
  })

  it('lets a button keep its own props', () => {
    renderThemed(
      <ButtonGroup disabled color="secondary">
        <Button data-testid="own" variant="contained" color="primary" disabled={false}>
          Own
        </Button>
      </ButtonGroup>
    )
    expect(hostProps('own')).toMatchObject({ disabled: false })
    expect(painted('own')).toMatchObject({ backgroundColor: primary.main })
  })

  it('takes the space props and a style, and accepts what a phone has no form of', () => {
    const sheet = StyleSheet.create({ own: { opacity: 0.5 } })
    renderThemed(
      <ButtonGroup data-testid="group" m={2} style={sheet.own} className="mine" as="section">
        {'Text'}
      </ButtonGroup>
    )
    expect(painted('group')).toMatchObject({ margin: 16, opacity: 0.5 })
  })
})
