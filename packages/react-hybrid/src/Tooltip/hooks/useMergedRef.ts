'use client'

import type { Ref } from 'react'

/** Gives `node` to a ref of any kind. */
const assign = (ref: Ref<unknown> | undefined, node: unknown) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) (ref as { current: unknown }).current = node
}

/** One ref that gives the node to each of `refs`, of any kind (none skipped). */
export const useMergedRef =
  (...refs: (Ref<unknown> | undefined)[]) =>
  (node: unknown) => {
    for (const ref of refs) assign(ref, node)
  }
