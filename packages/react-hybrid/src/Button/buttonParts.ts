import type { ComponentType } from 'react'
import { buttonShouldForwardProp } from '@gild-ui/shared/styles/Button'
import { createShouldForwardProp, props } from '@gild-ui/shared/styles/shouldForwardProp'
import { border, layout, space, typography } from '@soroush.tech/styled-system'
import { BaseInline, BasePressable, BaseText } from '../base'
import type { SharedStyleObject } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { onWeb, systemParsers, type SystemParser } from '../style/systemProps'
import {
  buttonIconStyles,
  buttonLabelStyles,
  buttonLoaderStyles,
  buttonStyles,
  type ButtonLabelStyleProps,
  type ButtonStyleProps,
} from './Button.styles'

// The parts of Button, which Fab and ToggleButton draw too: they style `ButtonRoot` again (one element
// on both platforms, so a phone reports its press to their styles) and render `ButtonFrame` with it.

type Props = Record<string, unknown>

/** Style props only a phone draws: their styles go in the `native` part, so the web reads none. */
const onNative = (parsers: readonly unknown[]): readonly SystemParser[] =>
  systemParsers(parsers).map(
    (parser) => (given: object) =>
      ({ native: parser(given) as SharedStyleObject['native'] }) as SharedStyleObject
  )

/** The root: a `button` on the web (an anchor with `href`), the platform's pressable on a phone. */
export const ButtonRoot = styled(BasePressable, {
  name: 'Button',
  label: 'Button',
  shouldForwardProp: (prop, isAttribute) =>
    prop !== 'groupItem' && buttonShouldForwardProp(prop, isAttribute),
  // After the theme's looks, so an instance's props win. A phone's text takes its type from its label.
  systemProps: [...systemParsers([space, layout, border]), ...onWeb([typography])],
  // Button's `size` is its own (`sm`, `md`), not a width and a height.
  ownProps: ['size'],
})<ButtonStyleProps>(...buttonStyles)

/** The label: a text, which takes the `typography` props on a phone (the web's root has them). */
export const ButtonLabel = styled(BaseText, {
  name: 'Button',
  slot: 'label',
  label: 'ButtonLabel',
  shouldForwardProp: createShouldForwardProp([...props, 'size', 'invisible']),
  systemProps: onNative([typography]),
})<ButtonLabelStyleProps>(buttonLabelStyles) as unknown as ComponentType<Props>

export const ButtonIcon = styled(BaseInline, {
  name: 'Button',
  slot: 'icon',
  label: 'ButtonIcon',
})(buttonIconStyles) as unknown as ComponentType<Props>

export const ButtonLoader = styled(BaseInline, {
  name: 'Button',
  slot: 'loader',
  label: 'ButtonLoader',
})(buttonLoaderStyles) as unknown as ComponentType<Props>
