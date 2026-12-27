'use client'

import { useId, useState } from 'react'
import { dir } from '@umber-style/rtl'
import { lengthInPoints } from '@gild-ui/shared/hybrid/theme'
import { transferListElements } from '@gild-ui/shared/elements/TransferList'
import type {
  TransferListSlot,
  TransferListValue,
  TransferSide,
} from '@gild-ui/shared/props/TransferList'
import { createShouldForwardProp } from '@gild-ui/shared/styles/shouldForwardProp'
import {
  createTransferList,
  resolveTransferList,
  transferListCountLabel,
  transferListHeaderState,
  transferListIconTransform,
  transferListIds,
  transferListItemIds,
  type TransferListState,
} from '@gild-ui/shared/styles/TransferList'
import { BaseInline, BaseScrollView, BaseView, ColorScope } from '../base'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { useTheme } from '../engine/styleEngine'
import { useFormControl } from '../FormControl/useFormControl'
import { useDefaultProps } from '../hooks/useDefaultProps'
import { Icon } from '../Icon'
import { Paper } from '../Paper'
import { mergeOverrides, type SlotProps } from '../style/overrides'
import { styled } from '../style/styled'
import { systemParsers } from '../style/systemProps'
import { Typography } from '../Typography'
import {
  transferListCheckStyles,
  transferListChevronStyles,
  transferListControlsStyles,
  transferListCountStyles,
  transferListHeaderStyles,
  transferListIconStyles,
  transferListItemsStyles,
  transferListItemStyles,
  transferListListStyles,
  transferListRootStyles,
  transferListTitleStyles,
  type TransferListChevronStyleProps,
  type TransferListListStyleProps,
  type TransferListRootStyleProps,
} from './TransferList.styles'
import type { TransferListProps } from '@gild-ui/react-core/TransferList/TransferList.types'

const TransferListRoot = styled(BaseView, {
  ...transferListElements.root,
  systemProps: systemParsers(transferListElements.root.systemProps),
})<TransferListRootStyleProps>(transferListRootStyles)

// The list's own props (`elevation`, `p`) reach its `Paper`: it is flat, and its rows hold the padding.
const TransferListList = styled(
  Paper,
  transferListElements.list
)<TransferListListStyleProps>(transferListListStyles)

const TransferListHeader = styled(BaseView, transferListElements.header)(transferListHeaderStyles)

const TransferListTitle = styled(BaseInline, transferListElements.title)(transferListTitleStyles)

const TransferListCount = styled(BaseInline, transferListElements.count)(transferListCountStyles)

const TransferListItems = styled(
  BaseScrollView,
  transferListElements.items
)(transferListItemsStyles)

const TransferListRow = styled(BaseView, transferListElements.item)(transferListItemStyles)

const TransferListCheck = styled(Checkbox, { label: 'TransferListCheck' })(transferListCheckStyles)

const TransferListControls = styled(
  BaseView,
  transferListElements.controls
)(transferListControlsStyles)

// A move's chevrons point the way the items go, so right to left they turn around.
const TransferListIcon = styled(BaseInline, transferListElements.icon)(transferListIconStyles, {
  transform: dir(transferListIconTransform),
})

const TransferListChevron = styled(BaseInline, {
  label: 'TransferListChevron',
  shouldForwardProp: createShouldForwardProp(['size', 'isSecond']),
})<TransferListChevronStyleProps>(transferListChevronStyles)

interface ListProps {
  side: TransferSide
  title?: string
  baseId: string
  state: TransferListState
  hasSelectAll: boolean
  getCountLabel: (checked: number, total: number) => string
  size: TransferListChevronStyleProps['size']
  color?: NonNullable<TransferListProps['color']>
  textColor?: NonNullable<TransferListProps['textColor']>
  disabled: boolean
  isError: boolean
  slotProps?: SlotProps<TransferListSlot>
}

/**
 * One of the two lists: its header (the select-all checkbox, the title, the count) over its rows, which
 * scroll. A row is its checkbox, named by the item's label. The title names the header's checkbox and
 * the rows (`aria-labelledby`, and `aria-label` for a phone's screen reader, which reads no reference
 * on iOS).
 */
function List({
  side,
  title,
  baseId,
  state,
  hasSelectAll,
  getCountLabel,
  size,
  color,
  textColor,
  disabled,
  isError,
  slotProps,
}: Readonly<ListProps>) {
  const theme = useTheme()
  const ids = transferListIds(baseId, side)
  const { enabledCount, checkedCount, total, isAll, isSome } = transferListHeaderState(state, side)

  return (
    <TransferListList
      elevation={0}
      p={0}
      isError={isError}
      data-side={side}
      {...mergeOverrides(slotProps?.list)}
    >
      <TransferListHeader {...mergeOverrides(slotProps?.header)}>
        {hasSelectAll && (
          <Checkbox
            id={ids.all}
            aria-label={title}
            aria-labelledby={ids.title}
            size={size}
            color={color}
            disabled={disabled || enabledCount === 0}
            checked={isAll}
            indeterminate={isSome}
            onChange={() => state.toggleAll(side)}
          />
        )}
        <TransferListTitle id={ids.title} {...mergeOverrides(slotProps?.title)}>
          <Typography variant="subtitle2" as="span" color={textColor}>
            {title}
          </Typography>
        </TransferListTitle>
        {hasSelectAll && (
          <TransferListCount {...mergeOverrides(slotProps?.count)}>
            <ColorScope color={theme.text.secondary}>
              <Typography variant="caption" color={textColor}>
                {getCountLabel(checkedCount, total)}
              </Typography>
            </ColorScope>
          </TransferListCount>
        )}
      </TransferListHeader>
      <TransferListItems
        role="list"
        aria-label={title}
        aria-labelledby={title ? ids.title : undefined}
        {...mergeOverrides(slotProps?.items)}
      >
        {state[side].map((item) => {
          const itemIds = transferListItemIds(baseId, state.items.indexOf(item))
          return (
            <TransferListRow key={item.value} role="listitem" {...mergeOverrides(slotProps?.item)}>
              <TransferListCheck
                id={itemIds.checkbox}
                aria-labelledby={itemIds.label}
                size={size}
                color={color}
                disabled={disabled || item.disabled}
                checked={state.isChecked(item)}
                onChange={() => state.toggle(item)}
              >
                <Typography variant="body2" as="span" id={itemIds.label} color={textColor}>
                  {item.label}
                </Typography>
              </TransferListCheck>
            </TransferListRow>
          )
        })}
      </TransferListItems>
    </TransferListList>
  )
}

/**
 * A transfer list: two lists, and the buttons that move the checked items from one to the other, written
 * once for the web and a phone. Each row is its checkbox, so a press anywhere on it toggles it. The value
 * is the values on the right; the items keep their own order on each side, and a disabled item stays
 * where it is. Every name (the lists' titles, the four buttons) is the app's. In a `FormControl` it takes
 * the field's size, color, error and disabled state, and its `FormLabel` names the group. Its props are
 * `@gild-ui/react`'s.
 */
export function TransferList({
  items,
  value,
  defaultValue,
  onChange,
  leftLabel,
  rightLabel,
  moveAllRightLabel,
  moveRightLabel,
  moveLeftLabel,
  moveAllLeftLabel,
  shouldShowMoveAll,
  hasSelectAll,
  getCountLabel = transferListCountLabel,
  size,
  color,
  textColor,
  disabled,
  error,
  id,
  className,
  style,
  slotProps,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...rest
}: Readonly<TransferListProps>) {
  const theme = useTheme()
  const dp = useDefaultProps('TransferList')
  const fc = useFormControl({
    id,
    error,
    disabled,
    size: size ?? dp.size,
    color: color ?? dp.color,
    textColor,
  })
  const settings = resolveTransferList(
    {
      moveAllRightLabel,
      moveRightLabel,
      moveLeftLabel,
      moveAllLeftLabel,
      shouldShowMoveAll,
      hasSelectAll,
    },
    dp
  )
  const baseId = useId()
  // The values on the right, controlled or not, and the checked ones.
  const [own, setOwn] = useState<readonly TransferListValue[]>(defaultValue ?? [])
  const [checked, setChecked] = useState<readonly TransferListValue[]>([])
  const state = createTransferList(
    items,
    { right: value ?? own, setRight: setOwn, checked, setChecked },
    onChange
  )
  // A chevron is as large as its button's text (the web's `1em`).
  const chevronSize = lengthInPoints(theme.fontSizes[theme.sizes[fc.size].fontSize])

  const list = (side: TransferSide, title: string | undefined) => (
    <List
      side={side}
      title={title}
      baseId={baseId}
      state={state}
      hasSelectAll={settings.hasSelectAll}
      getCountLabel={getCountLabel}
      size={fc.size}
      color={fc.color}
      textColor={fc.textColor}
      disabled={fc.disabled}
      isError={fc.error}
      slotProps={slotProps}
    />
  )

  const move = (
    label: string | undefined,
    isOff: boolean,
    onPress: () => void,
    name: 'chevron_right' | 'chevron_left',
    count: 1 | 2
  ) => (
    <Button
      variant="outlined"
      size={fc.size}
      color={fc.color}
      aria-label={label}
      disabled={fc.disabled || isOff}
      onClick={onPress}
    >
      <TransferListIcon {...mergeOverrides(slotProps?.icon)}>
        {Array.from({ length: count }, (_, index) => (
          <TransferListChevron key={index} size={fc.size} isSecond={index === 1}>
            <Icon name={name} size={chevronSize} color="inherit" />
          </TransferListChevron>
        ))}
      </TransferListIcon>
    </Button>
  )

  return (
    <TransferListRoot
      id={fc.id}
      role="group"
      isDisabled={fc.disabled}
      // Disabled, the group says so: its dimmed text is that of a control that is off.
      aria-disabled={fc.disabled || undefined}
      {...mergeOverrides(slotProps?.root, { style, className })}
      aria-labelledby={ariaLabelledby ?? fc.labelId}
      aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
      {...rest}
    >
      {list('left', leftLabel)}
      <TransferListControls {...mergeOverrides(slotProps?.controls)}>
        {settings.shouldShowMoveAll &&
          move(
            settings.moveAllRightLabel,
            state.isMoveOff('left', false),
            state.moveAllRight,
            'chevron_right',
            2
          )}
        {move(
          settings.moveRightLabel,
          state.isMoveOff('left', true),
          state.moveRight,
          'chevron_right',
          1
        )}
        {move(
          settings.moveLeftLabel,
          state.isMoveOff('right', true),
          state.moveLeft,
          'chevron_left',
          1
        )}
        {settings.shouldShowMoveAll &&
          move(
            settings.moveAllLeftLabel,
            state.isMoveOff('right', false),
            state.moveAllLeft,
            'chevron_left',
            2
          )}
      </TransferListControls>
      {list('right', rightLabel)}
    </TransferListRoot>
  )
}
