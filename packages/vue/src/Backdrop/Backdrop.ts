import { defineComponent, h, type SlotsType } from 'vue'
import { styled } from '../styled'
import { declare, rootProps } from '../props'
import { ViewRoot } from '../View/ViewRoot'
import { backdropStyles } from '@gild-ui/shared/styles/Backdrop'
import type { BackdropProps, BackdropSlots } from './Backdrop.types'

// Full-viewport scrim, behind the modal content and purely visual (see the shared styles).
const BackdropRoot = styled(ViewRoot, { name: 'Backdrop', label: 'Backdrop' })(backdropStyles)

/**
 * @description Dimmed overlay rendered behind a modal's content. Defaults to the theme `backdrop`
 * background; listeners and the other attributes go to the surface.
 */
export const Backdrop = defineComponent<
  BackdropProps,
  Record<never, never>,
  string,
  SlotsType<BackdropSlots>
>(
  (props, { attrs, slots }) =>
    () =>
      h(BackdropRoot, { bg: 'backdrop', ...rootProps(props, attrs) }, slots),
  {
    name: 'Backdrop',
    inheritAttrs: false,
    props: declare('style'),
    slots: {},
  }
)
