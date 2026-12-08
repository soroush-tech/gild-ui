'use client'

import { useId } from 'react'
import { styled } from '../style/styled'
import { dir } from '@umber-style/rtl'
import { type Theme } from '@gild-ui/shared/theme/themes'
import { space } from '@soroush.tech/styled-system'
import { useDefaultProps } from '../theme/hooks/useDefaultProps'
import { useFormControl } from '../FormControl'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { Icon } from '../Icon'
import { Paper } from '../Paper'
import { Typography } from '../Typography'
import { mergeOverrides, type SlotProps } from '#overrides'
import type { TransferListProps, TransferListSlot } from './TransferList.types'
import {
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
  transferListListShouldForwardProp,
  transferListListStyles,
  transferListRootShouldForwardProp,
  transferListRootStyles,
  transferListTitleStyles,
  type TransferListState,
} from '@gild-ui/shared/styles/TransferList'
import type { TransferSide } from '@gild-ui/shared/props/TransferList'
import { useTransferList } from './hooks/useTransferList'

const TransferListRoot = styled('div', {
  name: 'TransferList',
  label: 'TransferList',
  shouldForwardProp: transferListRootShouldForwardProp,
  systemProps: [space],
})<{ isDisabled: boolean }>(transferListRootStyles)

const TransferListList = styled(Paper, {
  name: 'TransferList',
  slot: 'list',
  label: 'TransferListList',
  shouldForwardProp: transferListListShouldForwardProp,
})<{ isError: boolean }>(transferListListStyles)

const TransferListHeader = styled('div', {
  name: 'TransferList',
  slot: 'header',
  label: 'TransferListHeader',
})(transferListHeaderStyles)

const TransferListTitle = styled('span', {
  name: 'TransferList',
  slot: 'title',
  label: 'TransferListTitle',
})(transferListTitleStyles)

const TransferListCount = styled('span', {
  name: 'TransferList',
  slot: 'count',
  label: 'TransferListCount',
})(transferListCountStyles)

const TransferListItems = styled('div', {
  name: 'TransferList',
  slot: 'items',
  label: 'TransferListItems',
})(transferListItemsStyles)

const TransferListRow = styled('div', {
  name: 'TransferList',
  slot: 'item',
  label: 'TransferListItem',
})(transferListItemStyles)

const TransferListControls = styled('div', {
  name: 'TransferList',
  slot: 'controls',
  label: 'TransferListControls',
})(transferListControlsStyles)

// A move's chevrons point the way the items go, so right to left they turn around.
const TransferListIcon = styled('span', {
  name: 'TransferList',
  slot: 'icon',
  label: 'TransferListIcon',
})(transferListIconStyles(dir(transferListIconTransform)))

interface ListProps {
  side: TransferSide
  title?: string
  baseId: string
  state: TransferListState
  hasSelectAll: boolean
  getCountLabel: (checked: number, total: number) => string
  size: keyof Theme['sizes']
  color?: keyof Theme['palette']
  textColor?: keyof Theme['text']
  disabled: boolean
  isError: boolean
  slotProps?: SlotProps<TransferListSlot>
}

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
  const items = state[side]
  const ids = transferListIds(baseId, side)
  const titleId = ids.title
  const { enabledCount, checkedCount, total, isAll, isSome } = transferListHeaderState(state, side)

  return (
    <TransferListList elevation={0} p={0} isError={isError} data-side={side} {...slotProps?.list}>
      <TransferListHeader {...slotProps?.header}>
        {hasSelectAll && (
          <Checkbox
            id={ids.all}
            aria-labelledby={titleId}
            size={size}
            color={color}
            disabled={disabled || enabledCount === 0}
            checked={isAll}
            indeterminate={isSome}
            onChange={() => state.toggleAll(side)}
          />
        )}
        <TransferListTitle id={titleId} {...slotProps?.title}>
          <Typography variant="subtitle2" as="span" color={textColor}>
            {title}
          </Typography>
        </TransferListTitle>
        {hasSelectAll && (
          <TransferListCount {...slotProps?.count}>
            <Typography variant="caption" color={textColor}>
              {getCountLabel(checkedCount, total)}
            </Typography>
          </TransferListCount>
        )}
      </TransferListHeader>
      <TransferListItems
        role="list"
        aria-labelledby={title ? titleId : undefined}
        {...slotProps?.items}
      >
        {items.map((item) => {
          const itemIds = transferListItemIds(baseId, state.items.indexOf(item))
          const labelId = itemIds.label
          return (
            <TransferListRow key={item.value} role="listitem" {...slotProps?.item}>
              <Checkbox
                id={itemIds.checkbox}
                aria-labelledby={labelId}
                size={size}
                color={color}
                disabled={disabled || item.disabled}
                checked={state.isChecked(item)}
                onChange={() => state.toggle(item)}
              >
                <Typography variant="body2" as="span" id={labelId} color={textColor}>
                  {item.label}
                </Typography>
              </Checkbox>
            </TransferListRow>
          )
        })}
      </TransferListItems>
    </TransferListList>
  )
}

/**
 * @description A transfer list: two lists, and the buttons that move the checked items from one
 * to the other. Each list is a list of rows whose checkbox is the row, so it is one tab stop and
 * the label toggles it. The value is the values on the right; the items keep their own order on
 * each side. A disabled item stays where it is. Every name - the lists' titles, the four buttons -
 * is the app's, so it carries no language of its own. In a `FormControl` it takes the field's
 * size, color, error and disabled state, and its `FormLabel` names the group.
 */
export function TransferList({
  items,
  value,
  defaultValue,
  onChange,
  leftLabel,
  rightLabel,
  moveAllRightLabel: moveAllRightLabelProp,
  moveRightLabel: moveRightLabelProp,
  moveLeftLabel: moveLeftLabelProp,
  moveAllLeftLabel: moveAllLeftLabelProp,
  shouldShowMoveAll: shouldShowMoveAllProp,
  hasSelectAll: hasSelectAllProp,
  getCountLabel = transferListCountLabel,
  size: sizeProp,
  color: colorProp,
  textColor: textColorProp,
  disabled: disabledProp,
  error: errorProp,
  id: idProp,
  className,
  style,
  slotProps,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'data-testid': dataTestid,
  ...spaceProps
}: Readonly<TransferListProps>) {
  const dp = useDefaultProps('TransferList')
  const fc = useFormControl({
    id: idProp,
    error: errorProp,
    disabled: disabledProp,
    size: sizeProp ?? dp.size,
    color: colorProp ?? dp.color,
    textColor: textColorProp,
  })
  const baseId = useId()
  const {
    moveAllRightLabel,
    moveRightLabel,
    moveLeftLabel,
    moveAllLeftLabel,
    shouldShowMoveAll,
    hasSelectAll,
  } = resolveTransferList(
    {
      moveAllRightLabel: moveAllRightLabelProp,
      moveRightLabel: moveRightLabelProp,
      moveLeftLabel: moveLeftLabelProp,
      moveAllLeftLabel: moveAllLeftLabelProp,
      shouldShowMoveAll: shouldShowMoveAllProp,
      hasSelectAll: hasSelectAllProp,
    },
    dp
  )

  const state = useTransferList({ items, value, defaultValue, onChange })
  const buttonProps = { variant: 'outlined', size: fc.size, color: fc.color } as const
  const isOff = (side: TransferSide, ofChecked: boolean) =>
    fc.disabled || state.isMoveOff(side, ofChecked)

  return (
    <TransferListRoot
      id={fc.id}
      role="group"
      isDisabled={fc.disabled}
      {...mergeOverrides(slotProps?.root, { style, className })}
      data-testid={dataTestid}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby ?? fc.labelId}
      aria-describedby={ariaDescribedby ?? fc['aria-describedby']}
      {...spaceProps}
    >
      <List
        side="left"
        title={leftLabel}
        baseId={baseId}
        state={state}
        hasSelectAll={hasSelectAll}
        getCountLabel={getCountLabel}
        size={fc.size}
        color={fc.color}
        textColor={fc.textColor}
        disabled={fc.disabled}
        isError={fc.error}
        slotProps={slotProps}
      />
      <TransferListControls {...slotProps?.controls}>
        {shouldShowMoveAll && (
          <Button
            {...buttonProps}
            aria-label={moveAllRightLabel}
            disabled={isOff('left', false)}
            onClick={state.moveAllRight}
          >
            <TransferListIcon {...slotProps?.icon}>
              <Icon name="chevron_right" size="1em" color="inherit" />
              <Icon name="chevron_right" size="1em" color="inherit" />
            </TransferListIcon>
          </Button>
        )}
        <Button
          {...buttonProps}
          aria-label={moveRightLabel}
          disabled={isOff('left', true)}
          onClick={state.moveRight}
        >
          <TransferListIcon {...slotProps?.icon}>
            <Icon name="chevron_right" size="1em" color="inherit" />
          </TransferListIcon>
        </Button>
        <Button
          {...buttonProps}
          aria-label={moveLeftLabel}
          disabled={isOff('right', true)}
          onClick={state.moveLeft}
        >
          <TransferListIcon {...slotProps?.icon}>
            <Icon name="chevron_left" size="1em" color="inherit" />
          </TransferListIcon>
        </Button>
        {shouldShowMoveAll && (
          <Button
            {...buttonProps}
            aria-label={moveAllLeftLabel}
            disabled={isOff('right', false)}
            onClick={state.moveAllLeft}
          >
            <TransferListIcon {...slotProps?.icon}>
              <Icon name="chevron_left" size="1em" color="inherit" />
              <Icon name="chevron_left" size="1em" color="inherit" />
            </TransferListIcon>
          </Button>
        )}
      </TransferListControls>
      <List
        side="right"
        title={rightLabel}
        baseId={baseId}
        state={state}
        hasSelectAll={hasSelectAll}
        getCountLabel={getCountLabel}
        size={fc.size}
        color={fc.color}
        textColor={fc.textColor}
        disabled={fc.disabled}
        isError={fc.error}
        slotProps={slotProps}
      />
    </TransferListRoot>
  )
}
