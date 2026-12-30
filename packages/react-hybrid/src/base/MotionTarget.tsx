import { cloneElement, useCallback, type ReactElement, type Ref } from 'react'
import { apply } from '@umber-style/react'
import { css } from '../engine/styleEngine'
import type { Base } from './types'
import type { MotionTargetProps } from './MotionTarget.types'

interface ChildProps {
  ref?: Ref<unknown>
  style?: unknown
  className?: string
}

/** Gives `node` to a ref of any kind. */
const assign = (ref: Ref<unknown> | undefined, node: unknown) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

/** One ref that gives the node to both `nodeRef` and the ref the child was given. */
const useNodeSetter = (nodeRef: MotionTargetProps['nodeRef'], childRef: Ref<unknown> | undefined) =>
  useCallback(
    (node: unknown) => {
      nodeRef.current = node
      assign(childRef, node)
    },
    [nodeRef, childRef]
  )

/**
 * What a transition moves, on the web: its one child itself, with no element around it, given the move
 * as a style entry after its own (`css()`, so the `web` part and the plugins of `configure` apply). A
 * component takes the entry in its `style`, after the entries it was given; an element of the page in
 * its `className`. The child's ref still gets the node, and so does `nodeRef`.
 */
export const MotionTarget: Base<MotionTargetProps> = ({ children, nodeRef, motion }) => {
  const child = children as ReactElement<ChildProps>
  const setNode = useNodeSetter(nodeRef, child.props.ref)
  const entry = css(motion)
  if (typeof child.type === 'string') {
    const classes = [child.props.className, apply(entry as never).className]
    return cloneElement(child, { ref: setNode, className: classes.filter(Boolean).join(' ') })
  }
  const { style } = child.props
  return cloneElement(child, { ref: setNode, style: style === undefined ? entry : [style, entry] })
}
