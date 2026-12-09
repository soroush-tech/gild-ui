import { createContext, useContext } from 'react'

// The colour of the frame around a content, on a phone: its texts and icons with no colour of their own
// take it, as the web's content inherits its frame's CSS `color`. Only a phone's `ColorScope` provides
// it; on the web it is never given, and the content inherits.
export const ScopeColor = createContext<string | undefined>(undefined)

/** The colour of the `ColorScope` around, on a phone; none on the web, where `color` is inherited. */
export const useColorScope = (): string | undefined => useContext(ScopeColor)
