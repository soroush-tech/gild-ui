'use client'

import { useCallback, useId, useMemo, useState } from 'react'
import type { TabValue } from '@gild-ui/shared/props/Tabs'
import { TabsValueContext } from '../TabsContext'
import type { TabContextProps } from '../../../../react/src/Tabs/TabContext/TabContext.types'

/**
 * Holds which tab is selected for a `Tabs` and the `TabPanel`s beside it, so the two can sit apart in
 * the tree - the tabs in a header, the panels in the body - and still be linked. It renders nothing of
 * its own. Its props are `@gild-ui/react`'s.
 */
export function TabContext({
  children,
  value: valueProp,
  defaultValue = null,
  onChange,
}: Readonly<TabContextProps>) {
  const [valueState, setValueState] = useState(defaultValue)
  const value = valueProp === undefined ? valueState : valueProp
  const baseId = useId()

  const select = useCallback(
    (next: TabValue) => {
      setValueState(next)
      onChange?.(next)
    },
    [onChange]
  )

  const context = useMemo(() => ({ value, select, baseId }), [value, select, baseId])
  return <TabsValueContext.Provider value={context}>{children}</TabsValueContext.Provider>
}
