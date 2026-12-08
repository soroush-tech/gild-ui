import { h } from 'vue'
import { MenuItem } from '../../MenuItem'

/** One `menuitemradio` row per name, the `current` one checked - the menu stories' branch pickers. */
export const radioRows = (names: readonly string[], current: string) =>
  names.map((name) =>
    h(
      MenuItem,
      { key: name, value: name, role: 'menuitemradio', selected: current === name },
      () => name
    )
  )
