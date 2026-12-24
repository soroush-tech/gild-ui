'use client'

import { useMemo } from 'react'
import { ButtonGroupContext } from '@gild-ui/react-core/ButtonGroup/ButtonGroupContext'
import { styled } from '@gild-ui/react-core/style/styled'
import {
  buttonGroupShouldForwardProp,
  buttonGroupStyles,
  buttonGroupSystemProps,
  type ButtonGroupStyleProps,
} from '@gild-ui/shared/styles/ButtonGroup'
import type { SpaceProps } from '@soroush.tech/styled-system'
import type { ButtonGroupProps } from '@gild-ui/react-core/ButtonGroup/ButtonGroup.types'

const GroupRoot = styled('div', {
  name: 'ButtonGroup',
  label: 'ButtonGroup',
  shouldForwardProp: buttonGroupShouldForwardProp,
  systemProps: buttonGroupSystemProps,
})<ButtonGroupStyleProps & SpaceProps>(...buttonGroupStyles)

/**
 * Groups related `Button` immediate children into a visually joined cluster and
 * broadcasts `variant` / `color` / `size` / `disabled` / `fullWidth` to them via
 * `ButtonGroupContext` (explicit props on a child win).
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
  as,
  children,
  style,
  className,
  ...rest
}: Readonly<ButtonGroupProps>) {
  const context = useMemo(
    () => ({ variant, color, size, disabled, fullWidth }),
    [variant, color, size, disabled, fullWidth]
  )

  return (
    <ButtonGroupContext.Provider value={context}>
      <GroupRoot
        as={as}
        role="group"
        orientation={orientation}
        borderRadius={borderRadius}
        variant={variant}
        color={color}
        fullWidth={fullWidth}
        {...rest}
        style={style}
        className={className}
      >
        {children}
      </GroupRoot>
    </ButtonGroupContext.Provider>
  )
}
