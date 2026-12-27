import type { ReactNode } from 'react'
import type { TabValue } from '../Tabs/Tabs.types'

export interface TabContextProps {
  children?: ReactNode
  /** The selected tab's value - `null` for none. Controlled with `onChange`. */
  value?: TabValue | null
  /** The selected tab's value at first, when uncontrolled. */
  defaultValue?: TabValue | null
  /** Fired with a tab's value when it is chosen. */
  onChange?: (value: TabValue) => void
}
