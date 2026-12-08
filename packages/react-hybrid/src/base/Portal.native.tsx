import {
  createContext,
  createElement,
  Fragment,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { View } from 'react-native'
import { styled } from 'umber-style/react-native'
import type { Base, BasePortalProps, PortalHostProps } from './types'

// A phone has no document to render into: a portal renders its content into a `PortalHost`, which the
// app renders once at its root, around the screens, inside its `ThemeProvider`. The host lays what the
// portals give it over the screens, in the order they mounted, and lets a touch through where none of
// them is. With no host around it, a portal renders its content in place.

/** What a host gives the portals inside it: a place for the content of each, by its key. */
interface PortalHostValue {
  set: (key: string, content: ReactNode) => void
  remove: (key: string) => void
}

const PortalHostContext = createContext<PortalHostValue | null>(null)

// Over the whole of the host, taking no touch of its own: its children do.
const PortalLayer = styled(View, { label: 'PortalLayer' })({
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: 'box-none',
})

/** The place the portals inside it render into: render it once at the root of the app, inside its `ThemeProvider`. */
export const PortalHost: Base<PortalHostProps> = ({ children }) => {
  const [entries, setEntries] = useState<ReadonlyArray<readonly [string, ReactNode]>>([])
  const value = useMemo<PortalHostValue>(
    () => ({
      set: (key, content) =>
        setEntries((current) => {
          const index = current.findIndex(([entry]) => entry === key)
          return index === -1 ? [...current, [key, content]] : current.with(index, [key, content])
        }),
      remove: (key) => setEntries((current) => current.filter(([entry]) => entry !== key)),
    }),
    []
  )
  return createElement(
    PortalHostContext.Provider,
    { value },
    children,
    entries.length > 0 &&
      createElement(
        PortalLayer,
        null,
        entries.map(([key, content]) => createElement(Fragment, { key }, content))
      )
  )
}

/** Renders its children into the nearest `PortalHost`, over the screens; in place with none, or with `disablePortal`. */
export const BasePortal: Base<BasePortalProps> = ({ children, disablePortal }) => {
  const found = useContext(PortalHostContext)
  const host = disablePortal ? null : found
  const key = useId()
  useEffect(() => {
    host?.set(key, children)
  }, [host, key, children])
  useEffect(() => () => host?.remove(key), [host, key])
  return host ? null : createElement(Fragment, null, children)
}
