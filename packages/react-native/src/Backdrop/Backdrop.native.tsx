import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'
import type { BackdropProps } from '@gild-ui/react-core/Backdrop/Backdrop.types'

// The phone's Backdrop, over the same props as the web's: a platform `Pressable` laid over the whole of
// the view it is in, in the backdrop color of the theme, so a press on it is the web's click. The web's
// `position: fixed` and `z-index: -1` place it behind the content of a modal, which a phone does by the
// order of the views; its `pointer-events: none` hands the click to the modal's root, which a phone
// does not need: the press is its own.
const BackdropRoot = styled('button', {
  name: 'Backdrop',
  label: 'Backdrop',
  shouldForwardProp: viewShouldForwardProp,
  systemProps: viewSystemProps,
})({
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
})

/**
 * @description Dimmed overlay laid over the view it is in. Defaults to the theme `backdrop`
 * background; `onClick` is called on a press.
 */
export function Backdrop({ style, className, ...rest }: Readonly<BackdropProps>) {
  return <BackdropRoot bg="backdrop" {...rest} {...mergeOverrides({ style, className })} />
}
