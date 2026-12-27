import { createContext } from 'react'

/**
 * The color a phone's `Icon color="inherit"` draws in: a phone's view inherits no color, so a component
 * whose text has a color of its own (a `Fab`'s contrast text) gives it to the icons inside it. Unset,
 * `inherit` is the color of the text, `theme.text.initial`.
 */
export const IconToneContext = createContext<string | undefined>(undefined)
