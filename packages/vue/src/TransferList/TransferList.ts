import { defineComponent, h, ref, useId, type SlotsType } from 'vue'
import { dir } from '@umber-style/rtl'
import type {
  TransferListItem,
  TransferListValue,
  TransferSide,
} from '@gild-ui/shared/props/TransferList'
import {
  createTransferList,
  resolveTransferList,
  transferListControlsStyles,
  transferListCountLabel,
  transferListCountStyles,
  transferListHeaderState,
  transferListHeaderStyles,
  transferListIconStyles,
  transferListIconTransform,
  transferListIds,
  transferListItemIds,
  transferListItemsStyles,
  transferListItemStyles,
  transferListListStyles,
  transferListRootStyles,
  transferListTitleStyles,
} from '@gild-ui/shared/styles/TransferList'
import { transferListElements } from '@gild-ui/shared/elements/TransferList'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { useFormControl, type ResolvedFormControl } from '../FormControl/useFormControl'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { Icon } from '../Icon'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import type { TransferListEmits, TransferListProps, TransferListSlots } from './TransferList.types'

const TransferListRoot = styled('div', transferListElements.root)(transferListRootStyles)

const TransferListList = styled(Paper, transferListElements.list)(transferListListStyles)

const TransferListHeader = styled('div', transferListElements.header)(transferListHeaderStyles)

const TransferListTitle = styled('span', transferListElements.title)(transferListTitleStyles)

const TransferListCount = styled('span', transferListElements.count)(transferListCountStyles)

const TransferListItems = styled('div', transferListElements.items)(transferListItemsStyles)

const TransferListRow = styled('div', transferListElements.item)(transferListItemStyles)

const TransferListControls = styled(
  'div',
  transferListElements.controls
)(transferListControlsStyles)

// A move's chevrons point the way the items go, so right to left they turn around.
const TransferListIcon = styled(
  'span',
  transferListElements.icon
)(transferListIconStyles(dir(transferListIconTransform)))

/** What one render of a `TransferList` draws its parts with. */
interface TransferListParts {
  fc: ResolvedFormControl
  slotProps: TransferListProps['slotProps']
  state: ReturnType<typeof createTransferList>
  settings: ReturnType<typeof resolveTransferList>
  getCountLabel: (checked: number, total: number) => string
  baseId: string
}

// A row: its checkbox is the row, and its label names it.
const row = ({ fc, slotProps, state, baseId }: TransferListParts, item: TransferListItem) => {
  const ids = transferListItemIds(baseId, state.items.indexOf(item))
  return h(
    TransferListRow,
    { key: item.value, role: 'listitem', ...mergeOverrides(slotProps?.item) },
    () =>
      h(
        Checkbox,
        {
          id: ids.checkbox,
          'aria-labelledby': ids.label,
          size: fc.size,
          color: fc.color,
          disabled: fc.disabled || item.disabled,
          checked: state.isChecked(item),
          onChange: () => state.toggle(item),
        },
        () =>
          h(
            Typography,
            { variant: 'body2', as: 'span', id: ids.label, color: fc.textColor },
            () => item.label
          )
      )
  )
}

// A list's header: its select-all checkbox, its title and its count.
const header = (parts: TransferListParts, side: TransferSide, title: string | undefined) => {
  const { fc, slotProps, state, settings, getCountLabel, baseId } = parts
  const ids = transferListIds(baseId, side)
  const counts = transferListHeaderState(state, side)
  return h(TransferListHeader, mergeOverrides(slotProps?.header), () =>
    [
      settings.hasSelectAll &&
        h(Checkbox, {
          id: ids.all,
          'aria-labelledby': ids.title,
          size: fc.size,
          color: fc.color,
          disabled: fc.disabled || counts.enabledCount === 0,
          checked: counts.isAll,
          indeterminate: counts.isSome,
          onChange: () => state.toggleAll(side),
        }),
      h(TransferListTitle, { id: ids.title, ...mergeOverrides(slotProps?.title) }, () =>
        h(Typography, { variant: 'subtitle2', as: 'span', color: fc.textColor }, () => title)
      ),
      settings.hasSelectAll &&
        h(TransferListCount, mergeOverrides(slotProps?.count), () =>
          h(Typography, { variant: 'caption', color: fc.textColor }, () =>
            getCountLabel(counts.checkedCount, counts.total)
          )
        ),
    ].filter(Boolean)
  )
}

// One side: its header over its rows.
const list = (parts: TransferListParts, side: TransferSide, title: string | undefined) => {
  const { fc, slotProps, state, baseId } = parts
  const ids = transferListIds(baseId, side)
  return h(
    TransferListList,
    {
      elevation: 0,
      p: 0,
      isError: fc.error,
      'data-side': side,
      ...mergeOverrides(slotProps?.list),
    },
    () => [
      header(parts, side, title),
      h(
        TransferListItems,
        {
          role: 'list',
          'aria-labelledby': title ? ids.title : undefined,
          ...mergeOverrides(slotProps?.items),
        },
        () => state[side].map((item) => row(parts, item))
      ),
    ]
  )
}

const chevrons = (
  { slotProps }: TransferListParts,
  name: 'chevron_right' | 'chevron_left',
  count: 1 | 2
) =>
  h(TransferListIcon, mergeOverrides(slotProps?.icon), () =>
    Array.from({ length: count }, () => h(Icon, { name, size: '1em', color: 'inherit' }))
  )

const move = (
  { fc }: TransferListParts,
  label: string | undefined,
  isOff: boolean,
  onClick: () => void,
  icon: ReturnType<typeof chevrons>
) =>
  h(
    Button,
    {
      variant: 'outlined',
      size: fc.size,
      color: fc.color,
      'aria-label': label,
      disabled: fc.disabled || isOff,
      onClick,
    },
    () => icon
  )

/**
 * @description A transfer list: two lists, and the buttons that move the checked items from one
 * to the other. Each list is a list of rows whose checkbox is the row, so it is one tab stop and
 * the label toggles it. The value is the values on the right; the items keep their own order on
 * each side. A disabled item stays where it is. Every name - the lists' titles, the four buttons -
 * is the app's, so it carries no language of its own. In a `FormControl` it takes the field's
 * size, color, error and disabled state, and its `FormLabel` names the group. `v-model` holds the
 * values on the right.
 */
export const TransferList = defineComponent<
  TransferListProps,
  TransferListEmits,
  string,
  SlotsType<TransferListSlots>
>(
  (props, { attrs, emit }) => {
    const defaults = useDefaultProps('TransferList')
    const field = useFormControl(() => ({
      id: props.id,
      error: props.error,
      disabled: props.disabled,
      size: props.size ?? defaults.value.size,
      color: props.color ?? defaults.value.color,
      textColor: props.textColor,
    }))
    const baseId = useId()
    const own = ref<readonly TransferListValue[]>(props.defaultValue ?? [])
    const checked = ref<readonly TransferListValue[]>([])

    return () => {
      const fc = field.value
      const { slotProps } = props
      const settings = resolveTransferList(props, defaults.value)
      const getCountLabel = props.getCountLabel ?? transferListCountLabel
      const state = createTransferList(
        props.items,
        {
          right: props.modelValue ?? props.value ?? own.value,
          setRight: (value) => {
            own.value = value
            emit('update:modelValue', value)
          },
          checked: checked.value,
          setChecked: (value) => (checked.value = value),
        },
        (value) => emit('change', value)
      )
      const parts: TransferListParts = { fc, slotProps, state, settings, getCountLabel, baseId }

      const { class: className, style: _style, ...rest } = attrs
      return h(
        TransferListRoot,
        {
          id: fc.id,
          role: 'group',
          isDisabled: fc.disabled,
          // Disabled, the group says so: its dimmed text is that of a control that is off.
          'aria-disabled': fc.disabled || undefined,
          ...mergeOverrides(slotProps?.root, { style: props.style, class: className }),
          ...rest,
          'aria-labelledby': attrs['aria-labelledby'] ?? fc.labelId,
          'aria-describedby': attrs['aria-describedby'] ?? fc['aria-describedby'],
        },
        () => [
          list(parts, 'left', props.leftLabel),
          h(TransferListControls, mergeOverrides(slotProps?.controls), () =>
            [
              settings.shouldShowMoveAll &&
                move(
                  parts,
                  settings.moveAllRightLabel,
                  state.isMoveOff('left', false),
                  state.moveAllRight,
                  chevrons(parts, 'chevron_right', 2)
                ),
              move(
                parts,
                settings.moveRightLabel,
                state.isMoveOff('left', true),
                state.moveRight,
                chevrons(parts, 'chevron_right', 1)
              ),
              move(
                parts,
                settings.moveLeftLabel,
                state.isMoveOff('right', true),
                state.moveLeft,
                chevrons(parts, 'chevron_left', 1)
              ),
              settings.shouldShowMoveAll &&
                move(
                  parts,
                  settings.moveAllLeftLabel,
                  state.isMoveOff('right', false),
                  state.moveAllLeft,
                  chevrons(parts, 'chevron_left', 2)
                ),
            ].filter(Boolean)
          ),
          list(parts, 'right', props.rightLabel),
        ]
      )
    }
  },
  {
    name: 'TransferList',
    inheritAttrs: false,
    props: {
      ...declare(
        'value',
        'defaultValue',
        'modelValue',
        'leftLabel',
        'rightLabel',
        'moveAllRightLabel',
        'moveRightLabel',
        'moveLeftLabel',
        'moveAllLeftLabel',
        'getCountLabel',
        'size',
        'color',
        'textColor',
        'id',
        'slotProps',
        'style'
      ),
      items: { type: Array, required: true },
      shouldShowMoveAll: flag,
      hasSelectAll: flag,
      disabled: flag,
      error: flag,
    },
    emits: { change: () => true, 'update:modelValue': () => true },
    slots: {},
  }
)
