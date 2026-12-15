'use client'

import { useState } from 'react'
import { useControlled } from '@gild-ui/hooks/useControlled'
import { createTransferList } from '@gild-ui/shared/styles/TransferList'
import type { TransferListItem, TransferListValue } from '@gild-ui/shared/props/TransferList'

export type {
  TransferListItem,
  TransferListValue,
  TransferSide,
} from '@gild-ui/shared/props/TransferList'

export interface UseTransferListParams {
  items: readonly TransferListItem[]
  /** The values on the right - `undefined` leaves it uncontrolled. */
  value?: readonly TransferListValue[]
  defaultValue?: readonly TransferListValue[]
  onChange?: (value: TransferListValue[]) => void
}

/**
 * A transfer list's state in React: `createTransferList` of `@gild-ui/shared` over React's state -
 * the values on the right (controlled or not) and the checked ones.
 */
export function useTransferList({
  items,
  value,
  defaultValue,
  onChange,
}: Readonly<UseTransferListParams>) {
  const [right, setRight] = useControlled<readonly TransferListValue[]>({
    controlled: value,
    default: defaultValue ?? [],
  })
  const [checked, setChecked] = useState<readonly TransferListValue[]>([])
  return createTransferList(items, { right, setRight, checked, setChecked }, onChange)
}
