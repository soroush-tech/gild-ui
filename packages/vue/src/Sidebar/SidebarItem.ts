import {
  computed,
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  watch,
  watchEffect,
  type SlotsType,
} from 'vue'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { Flex } from '../Flex'
import { Icon } from '../Icon/Icon'
import { Portal } from '../Portal/Portal'
import { Pressable } from '../Pressable/Pressable'
import { Typography } from '../Typography'
import { sidebarContextDefault } from '@gild-ui/shared/styles/Sidebar'
import {
  sidebarItemPillShouldForwardProp,
  sidebarItemPillStyles,
  sidebarItemShouldForwardProp,
  sidebarItemStyles,
} from '@gild-ui/shared/styles/SidebarItem'
import { SidebarContext } from './SidebarContext'
import type { SidebarItemEmits, SidebarItemProps, SidebarItemSlots } from './SidebarItem.types'

const SidebarItemRoot = styled(Pressable, {
  name: 'SidebarItem',
  label: 'SidebarItem',
  shouldForwardProp: sidebarItemShouldForwardProp,
})(...sidebarItemStyles)

const SidebarItemPill = styled('span', {
  name: 'SidebarItem',
  slot: 'pill',
  label: 'SidebarItemPill',
  shouldForwardProp: sidebarItemPillShouldForwardProp,
})(sidebarItemPillStyles)

/**
 * @description One entry of a `Sidebar`: an icon pinned to the anchored edge, plus content shown while
 * the rail is open - the `label` by default, or the default slot (on a right-anchored rail the content
 * renders to the icon's left). Built on `Pressable`, so it is a real button carrying nothing but the
 * styling declared here. Under the rail's `hasPanel`, the selected item's default slot is the panel's
 * content, teleported into it.
 */
export const SidebarItem = defineComponent<
  SidebarItemProps,
  SidebarItemEmits,
  string,
  SlotsType<SidebarItemSlots>
>(
  (props, { attrs, emit, slots }) => {
    const context = inject(
      SidebarContext,
      computed(() => sidebarContextDefault)
    )
    // With a panel, the content belongs to it, so the row falls back to the label.
    const ownsPanel = () => context.value.hasPanel && slots.default !== undefined
    const isPorting = () => ownsPanel() && (props.isSelected ?? false)

    // Only the name is published upward - the content is teleported, not lifted. An item that stops
    // porting clears the name before the next one publishes its own (`pre` before `post`), so
    // handing the panel from one item to the next leaves the winner's label in place, whichever
    // comes first in the rail.
    watch(isPorting, (porting) => {
      if (!porting) context.value.setPanelLabel?.(null)
    })
    watchEffect(
      () => {
        if (isPorting()) context.value.setPanelLabel?.(props.label)
      },
      { flush: 'post' }
    )
    onBeforeUnmount(() => {
      if (isPorting()) context.value.setPanelLabel?.(null)
    })

    // The attributes of the element, read as values: the engine takes `style` as a sheet entry.
    const attributes: Readonly<Record<string, unknown>> = attrs

    const handleClick = (event: MouseEvent) => {
      emit('click', event)
      emit('select')
    }

    return () => {
      const { isOpen, anchor, variant: railVariant, layout, panelId, panelNode } = context.value
      const { icon, label, isSelected, slotProps, style } = props
      const children = slots.default
      const color = props.color ?? 'primary'
      const variant = props.variant ?? railVariant
      const isStacked = layout === 'stacked'
      const owns = ownsPanel()
      const porting = isPorting()
      const content = () =>
        !owns && children
          ? children()
          : h(Typography, { as: 'span', variant: 'inherit', m: 0 }, () => label)
      const row = isStacked
        ? h(
            Flex,
            { as: 'span', flexDirection: 'column', alignItems: 'center', gap: 0.5, flexShrink: 0 },
            () => [
              h(
                SidebarItemPill,
                {
                  'data-sidebar-pill': 'true',
                  color,
                  isSelected,
                  itemVariant: variant,
                  ...mergeOverrides(slotProps?.pill),
                },
                () => h(Icon, { name: icon, size: '1.5rem', color: 'inherit' })
              ),
              content(),
            ]
          )
        : h(
            Flex,
            {
              as: 'span',
              flexDirection: anchor === 'right' ? 'row-reverse' : 'row',
              alignItems: 'center',
              gap: 2,
              // The content keeps its natural width while the rail moves: the rail clips it.
              flexShrink: 0,
            },
            () => [h(Icon, { name: icon, size: '1.25rem', color: 'inherit' }), isOpen && content()]
          )
      return [
        h(
          SidebarItemRoot,
          {
            // plain refuses press feedback too, matching its lack of a hover fill; a stacked item's
            // feedback is on its pill.
            feedback: variant === 'plain' || isStacked ? 'none' : 'highlight',
            color,
            size: props.size ?? 'sm',
            itemVariant: variant,
            isSelected,
            anchor,
            layout,
            disabled: props.disabled,
            'aria-label': label,
            'aria-pressed': isSelected ?? false,
            // An item driving a panel is a disclosure too.
            ...(owns && {
              'aria-expanded': isSelected ?? false,
              'aria-controls': porting ? panelId : undefined,
            }),
            onClick: handleClick,
            ...attributes,
            ...mergeOverrides(slotProps?.root, { style, class: attributes.class }),
          },
          () => row
        ),
        porting && panelNode && children && h(Portal, { container: panelNode }, () => children()),
      ]
    }
  },
  {
    name: 'SidebarItem',
    inheritAttrs: false,
    props: {
      icon: null,
      label: null,
      ...declare('variant', 'size', 'color', 'slotProps', 'style'),
      isSelected: flag,
      disabled: flag,
    },
    emits: { click: () => true, select: () => true },
    slots: {},
  }
)
