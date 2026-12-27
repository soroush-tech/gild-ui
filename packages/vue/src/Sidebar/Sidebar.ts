import {
  computed,
  defineComponent,
  h,
  provide,
  ref,
  useId,
  type ComponentPublicInstance,
  type SlotsType,
} from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { FlexRoot } from '../Flex/FlexRoot'
import {
  sidebarPanelStyles,
  sidebarRailShouldForwardProp,
  sidebarRailStyles,
  sidebarRootStyles,
} from '@gild-ui/shared/styles/Sidebar'
import { SidebarContext } from './SidebarContext'
import type { SidebarProps, SidebarSlots } from './Sidebar.types'

const SidebarRoot = styled(FlexRoot, {
  name: 'Sidebar',
  label: 'Sidebar',
  shouldForwardProp: sidebarRailShouldForwardProp,
})(sidebarRootStyles)

const SidebarRail = styled(FlexRoot, {
  name: 'Sidebar',
  slot: 'rail',
  label: 'SidebarRail',
  shouldForwardProp: sidebarRailShouldForwardProp,
})(sidebarRailStyles)

const SidebarPanelRoot = styled(FlexRoot, {
  name: 'Sidebar',
  slot: 'panel',
  label: 'SidebarPanel',
})(sidebarPanelStyles)

/**
 * @description A collapsible vertical icon rail: collapsed it shows icon-only items; open it also
 * shows each item's label, rendered away from the anchored edge. Purely controlled via `isOpen`. The
 * items read the state through `SidebarContext` (`provide`). With `hasPanel`, the selected item's
 * content renders in a second column beside the rail; the `panel` slot is a panel rendered in place.
 */
export const Sidebar = defineComponent<
  SidebarProps,
  Record<never, never>,
  string,
  SlotsType<SidebarSlots>
>(
  (props, { attrs, slots }) => {
    // The attributes of the element, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs
    const panelId = useId()
    // The panel's element is the container the selected item teleports into, so it is state: the
    // items render again once it exists.
    const panelNode = ref<HTMLElement | null>(null)
    // Only the selected item's label, published so the panel can be named after it.
    const panelLabel = ref<string | null>(null)
    const setPanelLabel = (label: string | null) => {
      panelLabel.value = label
    }
    // A panel given in place is not one the items port into.
    const hasPortPanel = () => (props.hasPanel ?? false) && slots.panel === undefined

    provide(
      SidebarContext,
      computed(() => ({
        isOpen: props.isOpen ?? false,
        anchor: props.anchor ?? 'left',
        variant: props.variant ?? 'text',
        layout: props.layout ?? 'inline',
        hasPanel: hasPortPanel(),
        panelId,
        panelNode: panelNode.value,
        setPanelLabel,
      }))
    )

    return () => {
      const { anchor = 'left', panelProps, slotProps, style } = props
      // The rail's layout and widths: the root's columns are drawn from them, and the rail is given
      // them for a theme's owner state.
      const rail = {
        isOpen: props.isOpen ?? false,
        railLayout: props.layout ?? 'inline',
        expandedWidth: props.expandedWidth ?? '14rem',
        collapsedWidth: props.collapsedWidth ?? '3.5rem',
        stackedWidth: props.stackedWidth ?? '5.5rem',
      }
      const panelWidth = props.panelWidth ?? '18rem'
      const panelOverrides = mergeOverrides(
        { style: panelProps?.style, class: panelProps?.class },
        slotProps?.panel
      )
      const panel = { as: 'section', width: panelWidth, ...panelProps, ...panelOverrides }
      return h(
        SidebarRoot,
        {
          as: 'nav',
          flexShrink: 0,
          ...rail,
          anchor,
          // Required, as on the web: Vue keeps a declared prop under its camelCase name.
          'aria-label': Reflect.get(props, 'ariaLabel'),
          ...attributes,
          ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
        },
        () => [
          h(
            SidebarRail,
            {
              flexDirection: 'column',
              gap: 1,
              flexShrink: 0,
              ...rail,
              ...mergeOverrides(slotProps?.rail),
            },
            () => slots.default?.()
          ),
          slots.panel && h(SidebarPanelRoot, panel, () => slots.panel?.()),
          hasPortPanel() &&
            h(SidebarPanelRoot, {
              // Unnamed while empty, so an idle panel is not announced as a region.
              'aria-label': panelLabel.value ?? undefined,
              ...panel,
              // After the app's props: the rail owns these. The element is the port target and the
              // id is what the selected item's aria-controls points at.
              // A styled element hands its ref the element.
              ref: (target: Element | ComponentPublicInstance | null) => {
                panelNode.value = target as HTMLElement | null
              },
              id: panelId,
            }),
        ]
      )
    }
  },
  {
    name: 'Sidebar',
    inheritAttrs: false,
    props: {
      ...declare(
        'layout',
        'stackedWidth',
        'anchor',
        'variant',
        'expandedWidth',
        'collapsedWidth',
        'panelWidth',
        'panelProps',
        'slotProps',
        'style'
      ),
      'aria-label': { type: String, required: true },
      isOpen: flag,
      hasPanel: flag,
    },
    slots: {},
  }
)
