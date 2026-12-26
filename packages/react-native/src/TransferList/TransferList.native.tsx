import { useId, useState } from 'react'
import { ScrollView } from 'react-native'
import { dir } from '@umber-style/rtl'
import { space } from '@soroush.tech/styled-system'
import { createShouldForwardProp } from '@soroush.tech/styled-system/should-forward-prop'
import type {
  TransferListItem,
  TransferListValue,
  TransferSide,
} from '@gild-ui/shared/props/TransferList'
import {
  createTransferList,
  resolveTransferList,
  transferListCountLabel,
  transferListHeaderState,
  transferListIconTransform,
  transferListIds,
  transferListItemIds,
  transferListListShouldForwardProp,
  transferListRootShouldForwardProp,
} from '@gild-ui/shared/styles/TransferList'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { useDefaultProps } from '@gild-ui/react-core/theme/hooks/useDefaultProps'
import { useFormControl } from '@gild-ui/react-core/FormControl'
import { Typography } from '@gild-ui/react-core/Typography'
import type { TransferListProps } from '@gild-ui/react-core/TransferList/TransferList.types'
import { Button } from '../Button'
import { Checkbox } from '../Checkbox'
import { Icon } from '../Icon'
import { Paper } from '../Paper'

// The phone's TransferList, over the same props as the web's: a row of two lists - each a flat `Paper`
// with a border, its header and its rows in a `ScrollView` 224 points tall (the web's 14rem) - and the
// column of buttons between them. Each row is a `Checkbox` whose label is the item's, so a press on the
// row toggles it; the buttons are `Button`s named by their labels, their chevrons turned around right to
// left. A phone has no hover: a row is not shaded under a finger, the Checkbox shows the press.

const TransferListRoot = styled('div', {
  name: 'TransferList',
  label: 'TransferList',
  shouldForwardProp: transferListRootShouldForwardProp,
  systemProps: [space],
})(({ theme, isDisabled }: { theme: StyleTheme; isDisabled: boolean }) => ({
  flexDirection: 'row' as const,
  alignItems: 'stretch' as const,
  alignSelf: 'stretch' as const,
  gap: theme.space[2],
  ...(isDisabled ? { opacity: 0.5 } : {}),
}))

const TransferListList = styled(Paper, {
  name: 'TransferList',
  slot: 'list',
  label: 'TransferListList',
  shouldForwardProp: transferListListShouldForwardProp,
})(({ theme, isError }: { theme: StyleTheme; isError: boolean }) => ({
  flexGrow: 1,
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
  overflow: 'hidden' as const,
  borderWidth: theme.borderWidths.thin,
  borderStyle: 'solid' as const,
  borderColor: isError ? theme.palette.error.main : theme.border.default,
}))

const TransferListHeader = styled('div', {
  name: 'TransferList',
  slot: 'header',
  label: 'TransferListHeader',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: theme.space[1],
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
  borderBottomWidth: theme.borderWidths.thin,
  borderStyle: 'solid' as const,
  borderColor: theme.border.default,
}))

const TransferListTitle = styled('div', {
  name: 'TransferList',
  slot: 'title',
  label: 'TransferListTitle',
})({ flexGrow: 1, flexShrink: 1, minWidth: 0 })

const TransferListCount = styled('div', {
  name: 'TransferList',
  slot: 'count',
  label: 'TransferListCount',
})({ flexShrink: 0 })

const TransferListItems = styled(ScrollView, {
  name: 'TransferList',
  slot: 'items',
  label: 'TransferListItems',
})({ height: 224 })

const TransferListRow = styled('div', {
  name: 'TransferList',
  slot: 'item',
  label: 'TransferListItem',
})(({ theme }: { theme: StyleTheme }) => ({
  paddingTop: theme.space[1],
  paddingBottom: theme.space[1],
  paddingLeft: theme.space[2],
  paddingRight: theme.space[2],
}))

const TransferListControls = styled('div', {
  name: 'TransferList',
  slot: 'controls',
  label: 'TransferListControls',
})(({ theme }: { theme: StyleTheme }) => ({
  justifyContent: 'center' as const,
  alignItems: 'stretch' as const,
  gap: theme.space[1],
}))

// A move's chevrons point the way the items go, so right to left they turn around; two overlap.
const TransferListIcon = styled('div', {
  name: 'TransferList',
  slot: 'icon',
  label: 'TransferListIcon',
})({
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  transform: dir(transferListIconTransform),
})

const Chevron = styled('div', {
  label: 'TransferListChevron',
  shouldForwardProp: createShouldForwardProp(['isSecond']),
})(({ isSecond }: { isSecond: boolean }) => (isSecond ? { marginLeft: -8 } : {}))

/**
 * @description A transfer list: two lists, and the buttons that move the checked items from one
 * to the other. Each row is a checkbox named by its item; the value is the values on the right, and
 * the items keep their own order on each side. A disabled item stays where it is. In a `FormControl`
 * it takes the field's size, color, error and disabled state, and its `FormLabel` names the group.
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
  // A phone has no `aria-describedby`: accepted and not used.
  'aria-describedby': _ariaDescribedby,
  ...rest
}: Readonly<TransferListProps>) {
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
  const [own, setOwn] = useState<readonly TransferListValue[]>(defaultValue ?? [])
  const [checked, setChecked] = useState<readonly TransferListValue[]>([])
  const state = createTransferList(
    items,
    { right: value ?? own, setRight: setOwn, checked, setChecked },
    onChange
  )

  const row = (item: TransferListItem) => {
    const ids = transferListItemIds(baseId, state.items.indexOf(item))
    return (
      <TransferListRow key={item.value} role="listitem" {...mergeOverrides(slotProps?.item)}>
        <Checkbox
          id={ids.checkbox}
          size={fc.size}
          color={fc.color}
          disabled={fc.disabled || item.disabled}
          checked={state.isChecked(item)}
          onChange={() => state.toggle(item)}
        >
          <Typography variant="body2" as="span" color={fc.textColor}>
            {item.label}
          </Typography>
        </Checkbox>
      </TransferListRow>
    )
  }

  const list = (side: TransferSide, title: string | undefined) => {
    const ids = transferListIds(baseId, side)
    const header = transferListHeaderState(state, side)
    return (
      <TransferListList
        elevation={0}
        p={0}
        isError={fc.error}
        data-side={side}
        {...mergeOverrides(slotProps?.list)}
      >
        <TransferListHeader {...mergeOverrides(slotProps?.header)}>
          {settings.hasSelectAll && (
            <Checkbox
              id={ids.all}
              aria-label={title}
              size={fc.size}
              color={fc.color}
              disabled={fc.disabled || header.enabledCount === 0}
              checked={header.isAll}
              indeterminate={header.isSome}
              onChange={() => state.toggleAll(side)}
            />
          )}
          <TransferListTitle id={ids.title} {...mergeOverrides(slotProps?.title)}>
            <Typography variant="subtitle2" as="span" color={fc.textColor}>
              {title}
            </Typography>
          </TransferListTitle>
          {settings.hasSelectAll && (
            <TransferListCount {...mergeOverrides(slotProps?.count)}>
              <Typography variant="caption" color={fc.textColor}>
                {getCountLabel(header.checkedCount, header.total)}
              </Typography>
            </TransferListCount>
          )}
        </TransferListHeader>
        <TransferListItems role="list" aria-label={title} {...mergeOverrides(slotProps?.items)}>
          {state[side].map(row)}
        </TransferListItems>
      </TransferListList>
    )
  }

  const chevrons = (name: 'chevron_right' | 'chevron_left', count: 1 | 2) => (
    <TransferListIcon {...mergeOverrides(slotProps?.icon)}>
      {Array.from({ length: count }, (_, index) => (
        <Chevron key={index} isSecond={index === 1}>
          <Icon name={name} size={fc.size} color={fc.textColor} />
        </Chevron>
      ))}
    </TransferListIcon>
  )
  const move = (
    label: string | undefined,
    isOff: boolean,
    onPress: () => void,
    icon: ReturnType<typeof chevrons>
  ) => (
    <Button
      variant="outlined"
      size={fc.size}
      color={fc.color}
      aria-label={label}
      disabled={fc.disabled || isOff}
      onClick={onPress}
      startIcon={icon}
    />
  )

  return (
    <TransferListRoot
      id={fc.id}
      role="group"
      isDisabled={fc.disabled}
      // Disabled, the group says so: its dimmed text is that of a control that is off.
      aria-disabled={fc.disabled || undefined}
      {...mergeOverrides(slotProps?.root, { style, className })}
      // A phone has no `<label for>`: the group names itself by its FormLabel while it is rendered.
      aria-labelledby={ariaLabelledby ?? fc.labelId}
      {...rest}
    >
      {list('left', leftLabel)}
      <TransferListControls {...mergeOverrides(slotProps?.controls)}>
        {settings.shouldShowMoveAll &&
          move(
            settings.moveAllRightLabel,
            state.isMoveOff('left', false),
            state.moveAllRight,
            chevrons('chevron_right', 2)
          )}
        {move(
          settings.moveRightLabel,
          state.isMoveOff('left', true),
          state.moveRight,
          chevrons('chevron_right', 1)
        )}
        {move(
          settings.moveLeftLabel,
          state.isMoveOff('right', true),
          state.moveLeft,
          chevrons('chevron_left', 1)
        )}
        {settings.shouldShowMoveAll &&
          move(
            settings.moveAllLeftLabel,
            state.isMoveOff('right', false),
            state.moveAllLeft,
            chevrons('chevron_left', 2)
          )}
      </TransferListControls>
      {list('right', rightLabel)}
    </TransferListRoot>
  )
}
