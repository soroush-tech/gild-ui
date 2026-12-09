import {
  Comment,
  Fragment,
  isVNode,
  Text,
  type ComponentPublicInstance,
  type VNode,
  type VNodeArrayChildren,
  type VNodeChild,
} from 'vue'

// What a component that hands its one child its handlers - a tooltip, a menu's trigger - reads of
// that child: the vnode of the element a slot gives, and the element a template ref holds.

/** The first element or component a slot renders, past fragments, comments and text. */
export function firstElement(nodes: VNodeChild): VNode | undefined {
  if (Array.isArray(nodes)) {
    for (const node of nodes as VNodeArrayChildren) {
      const found = firstElement(node as VNodeChild)
      if (found) return found
    }
    return undefined
  }
  if (!isVNode(nodes) || nodes.type === Comment || nodes.type === Text) return undefined
  return nodes.type === Fragment ? firstElement(nodes.children as VNodeArrayChildren) : nodes
}

/**
 * The element a template ref holds: the element itself, or the root of the component it is. A
 * component whose root is a fragment (a `Tooltip` round a button) starts with an empty text node:
 * its first element is the one after it.
 */
export function elementOf(value: Element | ComponentPublicInstance | null): HTMLElement | null {
  if (value === null || value instanceof Element) return value as HTMLElement | null
  const root = value.$el as Node | null
  if (root instanceof Element) return root as HTMLElement
  return (root?.nextSibling instanceof Element ? root.nextSibling : null) as HTMLElement | null
}

/** Whether a `disabled` attribute says so: `true`, or the bare attribute a template writes (`''`). */
export const isDisabled = (disabled: unknown) => disabled === true || disabled === ''
