import { defineComponent, h, type SlotsType } from 'vue'
import { space } from '@soroush.tech/styled-system'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import {
  chipAvatarStyles,
  chipBodyShouldForwardProp,
  chipBodyStyles,
  chipDeleteStyles,
  chipIconStyles,
  chipLabelStyles,
  chipRootStyles,
  chipShouldForwardProp,
  isChipDeleteKey,
  resolveChip,
} from '@gild-ui/shared/styles/Chip'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { Icon } from '../Icon'
import type { ChipProps, ChipSlots } from './Chip.types'

const ChipRoot = styled('div', {
  name: 'Chip',
  label: 'Chip',
  shouldForwardProp: chipShouldForwardProp,
  systemProps: [space],
})(chipRootStyles)

const ChipBody = styled('button', {
  name: 'Chip',
  slot: 'body',
  label: 'ChipBody',
  shouldForwardProp: chipBodyShouldForwardProp,
})(chipBodyStyles)

const ChipLabel = styled('span', { name: 'Chip', slot: 'label', label: 'ChipLabel' })(
  chipLabelStyles
)

const ChipIconBox = styled('span', { name: 'Chip', slot: 'icon', label: 'ChipIcon' })(
  chipIconStyles
)

const ChipAvatar = styled('span', { name: 'Chip', slot: 'avatar', label: 'ChipAvatar' })(
  chipAvatarStyles
)

const ChipDelete = styled('button', {
  name: 'Chip',
  slot: 'deleteIcon',
  label: 'ChipDeleteIcon',
})(chipDeleteStyles)

/**
 * @description A compact tag: a label, an icon or an avatar, and - given `@click` - a button, and
 * - given `@delete` - a delete control. A clickable chip is one tab stop; a deletable one deletes
 * through its control and through Backspace and Delete, so the control itself is out of the tab
 * order. Its text is the theme's `contrastText` on the color, so its contrast is the theme's.
 */
export const Chip = defineComponent<ChipProps, Record<never, never>, string, SlotsType<ChipSlots>>(
  (props, { attrs, slots }) => {
    const defaults = useDefaultProps('Chip')
    return () => {
      const { onClick, onDelete, disabled = false, slotProps, style } = props
      // `data-*` and `aria-*` name the chip: they go to its body, the element the user works.
      const [attributes, rest] = splitAttributes<Record<string, unknown>>(attrs)
      const { variant, color, size, shape, borderRadius, deleteLabel } = resolveChip(
        props,
        defaults.value
      )
      const isClickable = onClick !== undefined
      const isDeletable = onDelete !== undefined
      const handleKeyDown = (event: KeyboardEvent) => {
        if (!isDeletable || !isChipDeleteKey(event.key)) return
        event.preventDefault()
        onDelete(event)
      }
      const label = slots.label ?? (() => props.label)
      return h(
        ChipRoot,
        {
          ...rest,
          variant,
          color,
          size,
          shape,
          borderRadius,
          isDisabled: disabled,
          ...mergeOverrides(slotProps?.root, { style, class: rest.class }),
        },
        () =>
          [
            h(
              ChipBody,
              {
                as: isClickable ? 'button' : 'span',
                type: isClickable ? 'button' : undefined,
                // A chip that only deletes still needs the focus, for the keys. (The filter of the
                // body is the one of the style props, which knows the attribute by its DOM name.)
                tabIndex: !isClickable && isDeletable && !disabled ? 0 : undefined,
                disabled: isClickable ? disabled : undefined,
                isClickable,
                onClick,
                onKeydown: handleKeyDown,
                ...mergeOverrides(slotProps?.body),
                ...attributes,
              },
              () =>
                [
                  slots.avatar && h(ChipAvatar, mergeOverrides(slotProps?.avatar), slots.avatar),
                  !slots.avatar &&
                    slots.icon &&
                    h(ChipIconBox, mergeOverrides(slotProps?.icon), slots.icon),
                  h(ChipLabel, mergeOverrides(slotProps?.label), label),
                ].filter(Boolean)
            ),
            isDeletable &&
              h(
                ChipDelete,
                {
                  type: 'button',
                  tabindex: -1,
                  'aria-label': deleteLabel,
                  disabled,
                  onClick: onDelete,
                  ...mergeOverrides(slotProps?.deleteIcon),
                },
                () => h(Icon, { name: 'close', size: '1em', color: 'inherit' })
              ),
          ].filter(Boolean)
      )
    }
  },
  {
    name: 'Chip',
    inheritAttrs: false,
    props: {
      ...declare(
        'label',
        'variant',
        'color',
        'size',
        'shape',
        'borderRadius',
        'onClick',
        'onDelete',
        'deleteLabel',
        'slotProps',
        'style'
      ),
      disabled: flag,
    },
    slots: {},
  }
)
