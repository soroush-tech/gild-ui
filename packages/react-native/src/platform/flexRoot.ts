import { flexbox } from '@soroush.tech/styled-system'
import { viewShouldForwardProp, viewSystemProps } from '@gild-ui/shared/styles/View'

// What a component of the web styles over `Flex` (Paper, AppBar, Avatar) is on a phone: one platform
// `View` with the style props of View and Flex. Styling `Flex` itself would make the same one element,
// but with View's style props first, as they are inner: `layout` would read the component's own `size`
// (`sm`, `md`, ...) as a width and a height (a size of the theme is an object of paddings, which a phone
// takes as a broken length), and the component's own styles would come after an instance's style props
// (an AppBar's stacking order over its `zIndex`). So the root is a `div` with the style props after its
// styles, `size` left out of them.

/**
 * The style props of View and Flex, in their order. A component's own `size` (`sm`, `md`, ...) is not
 * the `size` shorthand of `layout`: it is left out, not undefined.
 */
export const flexRootSystemProps = [...viewSystemProps, flexbox].map(
  (parser) =>
    ({ size: _size, ...props }: Record<string, unknown>) =>
      parser(props)
)

/** Which props reach the native view: neither a style prop of View nor one of the component's own. */
export const forwardsOwn =
  (own: (prop: string) => boolean) =>
  (prop: string): boolean =>
    viewShouldForwardProp(prop) && own(prop)
