import type { ComponentProps, ElementType } from 'react'
import type { StyledStatics } from '@umber-style/react'
import { mergeOverrides, type StrictStyled } from './overrides'

/**
 * A component made by `styled` that takes `slotProps.root` as well as `style` and `className`, for the
 * layout primitives whose root is the component itself. It keeps what makes it a styled component
 * (its styles, tag and target), so `styled(Component)` still flattens into one element and the
 * component is still a selector.
 */
export function withRootOverrides<C extends ElementType & StyledStatics>(Root: C): StrictStyled<C> {
  const Component = ({ slotProps, style, className, ...rest }: ComponentProps<StrictStyled<C>>) => {
    const Element = Root as ElementType
    return <Element {...rest} {...mergeOverrides(slotProps?.root, { style, className })} />
  }
  // The statics are read when they are asked for, not when the component is defined: reading them
  // binds the engine, and a definition must leave it to the app's `configure`.
  const statics = (read: (root: C) => unknown) => ({ get: () => read(Root), enumerable: true })
  return Object.defineProperties(Component, {
    _styles: statics((root) => root._styles),
    _tag: statics((root) => root._tag),
    _shouldForwardProp: statics((root) => root._shouldForwardProp),
    _target: statics((root) => root._target),
    toString: { value: () => Root.toString(), enumerable: true },
  }) as unknown as StrictStyled<C>
}
