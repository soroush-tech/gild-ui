import type { ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { layout } from '@soroush.tech/styled-system'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import {
  BaseInline,
  BasePressable,
  BaseScrollView,
  BaseText,
  BaseTextInput,
  BaseView,
} from '../base'
import { View } from '../View'
import { styled } from './styled'
import { systemParsers } from './systemProps'

type Props = { 'data-testid'?: string; tone?: string; size?: string; 'aria-label'?: string }

describe('styled', () => {
  const Card = styled(BaseView, { name: 'Card' })<Props>({ opacity: 0.9 })
  const themeWith = (Card: object) =>
    ({ ...darkTheme, components: { Card } }) as unknown as typeof darkTheme

  it("takes the theme's looks of its name after its own styles, merging their parts", () => {
    renderThemed(
      <Card data-testid="card" tone="calm" />,
      themeWith({
        styleOverrides: {
          root: ({ ownerState }: { ownerState: Props }) => ({
            opacity: ownerState.tone === 'calm' ? 0.5 : 1,
            web: { padding: 2 },
            native: { padding: 2 },
          }),
        },
        variants: [
          { props: { tone: 'calm' }, style: { web: { margin: 3 }, native: { margin: 3 } } },
          { props: { tone: 'loud' }, style: { opacity: 1 } },
        ],
      })
    )
    expect(platform.painted('card')).toMatchObject({ opacity: 0.5, padding: 2, margin: 3 })
  })

  it('reads its overrides with `overridesResolver`, and takes no variant in a slot of its own', () => {
    const Part = styled(BaseView, {
      name: 'Card',
      slot: 'part',
      overridesResolver: (props, overrides) => overrides[String(props.tone)],
    })<Props>()
    renderThemed(
      <Part data-testid="part" tone="calm" />,
      themeWith({
        styleOverrides: { calm: { opacity: 0.25 } },
        variants: [{ props: { tone: 'calm' }, style: { opacity: 1 } }],
      })
    )
    expect(platform.painted('part')).toMatchObject({ opacity: 0.25 })
  })

  it('takes nothing of a theme with no looks for its name, or none for its slot', () => {
    const Part = styled(BaseView, { name: 'Card', slot: 'part' })<Props>({ opacity: 0.4 })
    renderThemed(
      <>
        <Card data-testid="card" />
        <Part data-testid="part" />
      </>,
      themeWith({ styleOverrides: { root: { opacity: 0.2 } } })
    )
    expect(platform.painted('card')).toMatchObject({ opacity: 0.2 })
    expect(platform.painted('part')).toMatchObject({ opacity: 0.4 })
    renderThemed(<Card data-testid="plain" />)
    expect(platform.painted('plain')).toMatchObject({ opacity: 0.9 })
  })

  it('takes the variants of a theme that has no overrides for its name', () => {
    renderThemed(
      <Card data-testid="card" tone="loud" />,
      themeWith({ variants: [{ props: { tone: 'loud' }, style: { opacity: 0.6 } }] })
    )
    expect(platform.painted('card')).toMatchObject({ opacity: 0.6 })
  })

  it("reads the style props last, but never the component's own names", () => {
    const Sized = styled(View, { ownProps: ['size'], systemProps: systemParsers([layout]) })<Props>(
      {
        width: 50,
      }
    )
    const Plain = styled(View, { systemProps: systemParsers([layout]) })<Props>({ width: 50 })
    renderThemed(
      <>
        <Sized data-testid="own" size="10px" />
        <Plain data-testid="read" size="10px" />
      </>
    )
    expect(platform.painted('own').width).toBe(50)
    expect(platform.painted('read').width).toBe(10)
  })

  it('lets a prop through only where every level of the component does', () => {
    const Quiet = styled(View as ComponentType<Props>, {
      label: 'Quiet',
      shouldForwardProp: (prop) => prop !== 'aria-label',
    })()
    renderThemed(<Quiet data-testid="quiet" aria-label="hidden" />)
    expect(platform.hostProps('quiet')).not.toHaveProperty('aria-label')
  })

  // A base of the web renders its element unstyled: a class of the engine given to a styled element is
  // written again in the layer of overrides, where an app's own looks would no longer win over it.
  it.each([
    ['BaseView', BaseView],
    ['BaseInline', BaseInline],
    ['BaseText', BaseText],
    ['BasePressable', BasePressable],
    ['BaseScrollView', BaseScrollView],
    ['BaseTextInput', BaseTextInput],
  ] as const)(
    "writes the rule of a component over %s once, among the components, under the theme's looks",
    (_, base) => {
      const Part = styled(base as ComponentType<Props>, { name: 'Card', label: 'Part' })({
        opacity: 0.9,
      })
      renderThemed(
        <>
          <Part data-testid="own" />
          <Card data-testid="themed" />
        </>,
        themeWith({ styleOverrides: { root: { opacity: 0.5 } } })
      )
      expect(platform.layersOf('own')).toEqual(
        platform.select({ web: ['gild-components'], native: [] })
      )
      expect(platform.painted('own').opacity).toBe(0.5)
      expect(platform.painted('themed').opacity).toBe(0.5)
    }
  )
})
