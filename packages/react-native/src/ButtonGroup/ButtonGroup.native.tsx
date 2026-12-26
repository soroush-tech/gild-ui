import { Children, useMemo, type ReactNode } from 'react'
import { space } from '@soroush.tech/styled-system'
import { mergeOverrides } from '../platform/overrides'
import { styled } from '@gild-ui/react-core/style/styled'
import { ButtonGroupContext } from '@gild-ui/react-core/ButtonGroup/ButtonGroupContext'
import { buttonGroupShouldForwardProp } from '@gild-ui/shared/styles/ButtonGroup'
import type { ButtonGroupOrientation } from '@gild-ui/shared/props/ButtonGroup'
import type { ButtonGroupProps } from '@gild-ui/react-core/ButtonGroup/ButtonGroup.types'
import { ButtonGroupItemContext, type ButtonGroupItem } from './ButtonGroupItemContext'

// The phone's ButtonGroup, over the same props as the web's: a row (or a column) of the platform
// `View` that gives its buttons the group's props, as the web's does, and tells each one its place,
// which the button draws: the outer corners rounded, the inner ones square, one seam between two.

interface GroupRootProps {
  orientation: ButtonGroupOrientation
  fullWidth: boolean
}

const GroupRoot = styled('div', {
  name: 'ButtonGroup',
  label: 'ButtonGroup',
  shouldForwardProp: buttonGroupShouldForwardProp,
  systemProps: [space],
})<GroupRootProps>(({ orientation, fullWidth }) => ({
  flexDirection: orientation === 'vertical' ? 'column' : 'row',
  // As wide as its buttons, as the web's `inline-flex` is, or as its container.
  ...(fullWidth ? { alignSelf: 'stretch' } : { alignSelf: 'flex-start' }),
}))

const positionOf = (index: number, count: number): ButtonGroupItem['position'] => {
  if (count === 1) return 'only'
  if (index === 0) return 'first'
  return index === count - 1 ? 'last' : 'middle'
}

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

/**
 * Groups related `Button` children into a visually joined cluster and gives them `variant` /
 * `color` / `size` / `disabled` / `fullWidth` through `ButtonGroupContext` (explicit props on a child
 * win).
 */
export function ButtonGroup({
  variant = 'outlined',
  // color/size stay undefined here so children fall back to theme.defaults themselves.
  color,
  size,
  orientation = 'horizontal',
  borderRadius,
  disabled = false,
  fullWidth = false,
  // A phone has one kind of view.
  as: _as,
  children,
  style,
  className,
  ...rest
}: Readonly<ButtonGroupProps>) {
  const context = useMemo(
    () => ({ variant, color, size, disabled, fullWidth }),
    [variant, color, size, disabled, fullWidth]
  )
  const items = Children.toArray(children)
  return (
    <ButtonGroupContext.Provider value={context}>
      <GroupRoot
        role="group"
        orientation={orientation}
        fullWidth={fullWidth}
        {...rest}
        {...mergeOverrides({ style, className })}
      >
        {items.map((child, index) => (
          <GroupItem
            // `Children.toArray` gives each child a key of its own.
            key={(child as { key?: string }).key ?? index}
            position={positionOf(index, items.length)}
            orientation={orientation}
            borderRadius={borderRadius}
            variant={variant}
            color={color}
            fullWidth={fullWidth}
          >
            {child}
          </GroupItem>
        ))}
      </GroupRoot>
    </ButtonGroupContext.Provider>
  )
}
