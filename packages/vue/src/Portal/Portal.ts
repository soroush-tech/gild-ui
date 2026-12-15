import { defineComponent, h, Teleport, type SlotsType } from 'vue'
import { ThemeScope } from '@umber-style/vue'
import { declare } from '../props'
import { resolveContainer } from '@gild-ui/shared/dom/resolveContainer'
import type { PortalProps, PortalSlots } from './Portal.types'

/**
 * Renders its content into a DOM node outside the parent hierarchy (the document body by default),
 * with Vue's `Teleport`, inside the wrapper of the nearest nested `ThemeProvider` so the theme of the
 * subtree reaches it. Renders nothing during server rendering.
 */
export const Portal = defineComponent<
  PortalProps,
  Record<never, never>,
  string,
  SlotsType<PortalSlots>
>(
  (props, { slots }) =>
    () =>
      typeof document === 'undefined'
        ? null
        : h(
            Teleport,
            { to: resolveContainer(props.container) ?? document.body },
            h(ThemeScope, null, () => slots.default?.())
          ),
  {
    name: 'Portal',
    inheritAttrs: false,
    props: declare('container'),
    slots: {},
  }
)
