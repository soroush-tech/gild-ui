'use client'

import { Children, Fragment, isValidElement, useMemo, type ReactNode } from 'react'
import { buttonGroupItemPosition } from '@gild-ui/shared/styles/ButtonGroup'
import type { ButtonGroupItem } from '@gild-ui/shared/props/ButtonGroup'
import { mergeOverrides } from '../style/overrides'
import type { ButtonGroupRoot } from './buttonGroupParts'
import { ButtonGroupContext } from './ButtonGroupContext'
import { ButtonGroupItemContext } from './ButtonGroupItemContext'
import type { ButtonGroupProps } from '@gild-ui/react-core/ButtonGroup/ButtonGroup.types'

/**
 * The children of a group, each with a key: the children of a fragment are children of the group (a
 * fragment draws nothing), and `null`, `false` and `undefined` are none.
 */
const itemsOf = (children: ReactNode, prefix = ''): [string, ReactNode][] =>
  Children.toArray(children).flatMap((child, index): [string, ReactNode][] => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [[`${prefix}${index}`, child]]
    // `Children.toArray` gives every element a key.
    const key = `${prefix}${String(child.key)}`
    return child.type === Fragment ? itemsOf(child.props.children, `${key}/`) : [[key, child]]
  })

/** A child of the group, told where it sits and what of the group's look it draws. */
function GroupItem({
  children,
  position,
  orientation,
  borderRadius,
  variant,
  color,
  fullWidth,
}: Readonly<ButtonGroupItem & { children: ReactNode }>) {
  const item = useMemo(
    () => ({ position, orientation, borderRadius, variant, color, fullWidth }),
    [position, orientation, borderRadius, variant, color, fullWidth]
  )
  return <ButtonGroupItemContext.Provider value={item}>{children}</ButtonGroupItemContext.Provider>
}

/** The props of a group's frame: a group's, and the root that draws it. */
type ButtonGroupFrameProps = ButtonGroupProps & {
  /** The root: `ButtonGroupRoot`, or a component made by `styled(ButtonGroupRoot)`. */
  root: typeof ButtonGroupRoot
}

/**
 * What `ButtonGroup` and `ToggleButtonGroup` render: the group's defaults given to its buttons through
 * `ButtonGroupContext`, and each child told its place, which the button draws (its outer corners
 * rounded, a seam between two).
 */
export function ButtonGroupFrame({
  root: Root,
  variant = 'outlined',
  // color/size stay undefined here so children fall back to theme.defaults themselves.
  color,
  size,
  orientation = 'horizontal',
  borderRadius,
  disabled = false,
  fullWidth = false,
  children,
  style,
  className,
  ...rest
}: Readonly<ButtonGroupFrameProps>) {
  const context = useMemo(
    () => ({ variant, color, size, disabled, fullWidth }),
    [variant, color, size, disabled, fullWidth]
  )
  const items = itemsOf(children)
  return (
    <ButtonGroupContext.Provider value={context}>
      <Root
        role="group"
        orientation={orientation}
        fullWidth={fullWidth}
        {...rest}
        {...mergeOverrides({ style, className })}
      >
        {items.map(([key, child], index) => (
          <GroupItem
            key={key}
            position={buttonGroupItemPosition(index, items.length)}
            orientation={orientation}
            borderRadius={borderRadius}
            variant={variant}
            color={color}
            fullWidth={fullWidth}
          >
            {child}
          </GroupItem>
        ))}
      </Root>
    </ButtonGroupContext.Provider>
  )
}
