import { inject } from 'vue'
import type { TableContextValue } from '@gild-ui/shared/props/Table'
import { TableContext } from './TableContext'

/** The config of the enclosing `Table`, read in a render: empty outside a table. Call it in `setup`. */
export const injectTable = (): (() => TableContextValue) => {
  const table = inject(TableContext, undefined)
  return () => table?.value ?? {}
}
