import { h, type VNodeChild } from 'vue'
import { Button } from '../../Button'
import { Menu } from '../../Menu'

/**
 * A tab's own menu, for its `secondaryAction` slot: a small button named `label` opens `rows`,
 * lined up with the tab's end.
 */
export const tabMenu = (label: string, rows: () => VNodeChild) => () =>
  h(
    Menu,
    { align: 'end' },
    {
      trigger: () => h(Button, { size: 'sm', variant: 'text', 'aria-label': label }, () => '⋮'),
      default: rows,
    }
  )
