import {
  cloneVNode,
  Comment,
  isVNode,
  normalizeStyle,
  ref,
  type ComponentPublicInstance,
  type EmitFn,
  type VNode,
} from 'vue'
import { useTheme } from '@umber-style/vue'
import type { TransitionOwnProps } from '@gild-ui/shared/props/Transition'
import type { TransitionStyleContext } from '@gild-ui/shared/styles/Transition'
import { declare, flag, type Slot } from './props'
import {
  transitionEmits,
  useTransition,
  type TransitionEmits,
  type TransitionEvent,
} from './useTransition'

/** The runtime declaration of the own props every transition around one child takes. */
export const transitionProps = {
  ...declare('timeout', 'easing'),
  isShown: flag,
  shouldAppear: flag,
  shouldMountOnEnter: flag,
  shouldUnmountOnExit: flag,
}

export { transitionEmits, type TransitionEmits }

/** The slots of a transition around one child: the one element that moves. */
export interface TransitionSlots {
  default?: Slot
}

/** A transition's own work at a moment, before the event is emitted: a `Slide` measures on enter. */
export type OwnCallbacks = Partial<Record<TransitionEvent, (node: HTMLElement) => void>>

/**
 * The part every transition that wraps one child shares, as `useTransitionChild` of `@gild-ui/react`:
 * the status, the child's ref, and the child cloned with the transition's style over its own. A child
 * that is a component takes the style in a list after its own (its entries of `StyleSheet.create`
 * stay entries); an element takes it merged into its own. `own` runs before each event is emitted.
 * The render function it returns renders nothing while unmounted. Call it in `setup`.
 */
export function useTransitionChild(
  props: TransitionOwnProps,
  emit: EmitFn<TransitionEmits>,
  slots: TransitionSlots,
  getStyle: (context: TransitionStyleContext) => Record<string, unknown>,
  own: OwnCallbacks = {}
): () => VNode | null {
  const theme = useTheme()
  const child = ref<Element | ComponentPublicInstance | null>(null)
  // The element of the child: itself, or the root of the component it is.
  const node = () => {
    const value = child.value
    return (value instanceof Element ? value : value?.$el) as HTMLElement | null
  }
  const { status, duration } = useTransition(
    () => ({
      isShown: props.isShown ?? false,
      shouldAppear: props.shouldAppear ?? true,
      shouldMountOnEnter: props.shouldMountOnEnter ?? false,
      shouldUnmountOnExit: props.shouldUnmountOnExit ?? false,
      timeout: props.timeout ?? theme.value.transitions.duration.standard,
    }),
    node,
    (event, element) => {
      own[event]?.(element)
      // One event of the six, each emitted with the node: Vue types `emit` as one overload for each.
      ;(emit as (name: TransitionEvent, node: HTMLElement) => void)(event, element)
    }
  )

  return () => {
    if (status.value === 'unmounted') return null
    const content = [slots.default?.()]
      .flat()
      .find((vnode): vnode is VNode => isVNode(vnode) && vnode.type !== Comment)
    if (!content) return null
    const style = getStyle({
      status: status.value,
      duration: duration.value,
      easing: theme.value.transitions.easing[props.easing ?? 'standard'],
    })
    const childStyle: unknown = content.props?.style
    const isEntry =
      Array.isArray(childStyle) ||
      (typeof childStyle === 'object' && childStyle !== null && 'className' in childStyle)
    const cloned = cloneVNode(content, { ref: child }, true)
    cloned.props!.style = isEntry ? [childStyle, style] : normalizeStyle([childStyle, style])
    return cloned
  }
}
