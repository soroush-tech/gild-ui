import { Children, useState } from 'react'
import { at, state } from '@umber-style/react-native'
import { dir } from '@umber-style/rtl'
import { mergeOverrides } from '../platform/overrides'
import { alpha, styled } from '@gild-ui/react-core/style/styled'
import { Typography } from '@gild-ui/react-core/Typography'
import type { StyleTheme } from '@gild-ui/shared/theme/themes'
import type { NavGroupProps } from '@gild-ui/react-core/NavTree/NavGroup/NavGroup.types'
import { Icon } from '../Icon'
import { Collapse } from '../Collapse'

// The phone's NavGroup, over the same props as the web's: a name over a column of its links. A phone
// has no `details`: a group that folds is a pressable row - a button to the screen reader, with its
// `aria-expanded` - over a `Collapse` of its links, and the row's arrow points along the row closed
// (to the left right to left, with `dir()`) and down open.

const NavGroupRoot = styled('section', { name: 'NavGroup', label: 'NavGroup' })({})

// The name of a group that does not fold: `Typography`'s heading, drawn as this element.
const NavGroupHeading = styled('h2', {
  name: 'NavGroup',
  slot: 'label',
  label: 'NavGroupLabel',
})(({ theme }: { theme: StyleTheme }) => ({
  margin: 0,
  paddingVertical: theme.space[1],
  paddingHorizontal: theme.space[2],
}))

// The name of a group that folds: a row with its arrow, washed while a finger holds it.
const NavGroupSummary = styled('button', {
  name: 'NavGroup',
  slot: 'label',
  label: 'NavGroupLabel',
})(({ theme }: { theme: StyleTheme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingVertical: theme.space[1],
  paddingHorizontal: theme.space[2],
  borderRadius: 24,
  ...at(state('pressed'), { backgroundColor: alpha(theme.palette.primary.main, 0.1) }),
}))

const NavGroupName = styled('span', { label: 'NavGroupName' })({ flexShrink: 1 })

const NavGroupArrow = styled('div', {
  label: 'NavGroupArrow',
  shouldForwardProp: (prop) => prop !== 'isOpen',
})(({ isOpen }: { isOpen: boolean }) => ({
  transform: isOpen ? 'rotate(90deg)' : dir({ rtl: 'scaleX(-1)' }),
}))

const NavGroupList = styled('ul', {
  name: 'NavGroup',
  slot: 'list',
  label: 'NavGroupList',
})(({ theme }: { theme: StyleTheme }) => ({ flexDirection: 'column', gap: theme.space[0.25] }))

const NavGroupItem = styled('li', { label: 'NavGroupItem' })({})

/**
 * A group of a `NavTree`: a name over a column of `NavLink`s. Plain, the name is a heading and the
 * links always show; collapsible, the name is a row that folds and opens them.
 */
export function NavGroup({
  label,
  children,
  isCollapsible = false,
  isOpen = false,
  style,
  className,
  slotProps,
  ...rest
}: Readonly<NavGroupProps>) {
  // The reader folds and opens it; a change of `isOpen` opens or closes it, as a `details` does.
  const [open, setOpen] = useState(isOpen)
  const [given, setGiven] = useState(isOpen)
  if (given !== isOpen) {
    setGiven(isOpen)
    setOpen(isOpen)
  }
  const list = (
    <NavGroupList {...mergeOverrides(slotProps?.list)}>
      {/* Each child in an item of its own, keyed by Children.map. */}
      {Children.map(children, (child) => (
        <NavGroupItem>{child}</NavGroupItem>
      ))}
    </NavGroupList>
  )
  const root = { ...rest, ...mergeOverrides(slotProps?.root, { style, className }) }
  if (isCollapsible) {
    return (
      <NavGroupRoot {...root}>
        <NavGroupSummary
          role="button"
          aria-expanded={open}
          {...mergeOverrides(slotProps?.label)}
          onClick={() => setOpen(!open)}
        >
          <NavGroupName>{label}</NavGroupName>
          <NavGroupArrow isOpen={open}>
            <Icon name="chevron_right" size={16} color="initial" />
          </NavGroupArrow>
        </NavGroupSummary>
        <Collapse isShown={open}>{list}</Collapse>
      </NavGroupRoot>
    )
  }
  return (
    <NavGroupRoot {...root}>
      <Typography as={NavGroupHeading} variant="subtitle2" {...mergeOverrides(slotProps?.label)}>
        {label}
      </Typography>
      {list}
    </NavGroupRoot>
  )
}
