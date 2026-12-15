/** A row of a menu's data: its value, its label and the entries of its submenu. */
interface MenuRowEntry {
  value?: string | number
  label?: unknown
  submenu?: readonly unknown[] | null
}

/** An entry of a menu's data: a row, or `{ type: 'divider' }`. */
type MenuEntry = { type: 'divider' } | MenuRowEntry

type RowOf<Entry> = Exclude<Entry, { type: 'divider' }>

/**
 * An entry of a menu drawn from its data, with the key it is drawn under: a divider (`row: null`), or
 * a row's own props, its label and its submenu apart.
 */
export type MenuRow<Entry extends MenuEntry> =
  | { key: string; row: null; label?: undefined; submenu?: undefined }
  | {
      key: string | number
      row: Omit<RowOf<Entry>, 'label' | 'submenu'>
      label: RowOf<Entry>['label']
      submenu: RowOf<Entry>['submenu']
    }

const isDivider = (entry: MenuEntry): entry is { type: 'divider' } =>
  'type' in entry && entry.type === 'divider'

/**
 * The entries of a menu's data, keyed: a row by its `value`, else its place; a divider by its place
 * among the dividers, so adding or moving a row doesn't change it. An empty submenu is `null`, so its
 * row shows its `emptyLabel`.
 */
export function menuRows<Entry extends MenuEntry>(entries: readonly Entry[]): MenuRow<Entry>[] {
  let dividers = 0
  return entries.map((entry, index): MenuRow<Entry> => {
    if (isDivider(entry)) {
      dividers += 1
      return { key: `divider-${dividers}`, row: null }
    }
    const { label, submenu, ...row } = entry as RowOf<Entry>
    return {
      key: entry.value ?? `row-${index}`,
      row,
      label,
      submenu: submenu?.length === 0 ? null : submenu,
    }
  })
}
