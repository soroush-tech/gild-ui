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
import { styled } from '@umber-style/react-native'
import type { StyleTheme } from '../engine/styleEngine'
import { createHostRegistry, useNamedHost } from './portalHosts'
import type { Base, BasePortalProps, PortalHostProps } from './types'

// A phone has no document to render into: a portal renders its content into a `PortalHost`, which the
// app renders once at its root, around the screens, inside its `ThemeProvider`. The host lays what the
// portals give it over the screens, in the order they mounted, and lets a touch through where none of
// them is. With no host around it, a portal renders its content in place. A named host draws the
// content of the portals that name it where it stands, in the flow of the views around it.

/** What a host gives the portals inside it: a place for the content of each, by its key. */
interface PortalHostValue {
  set: (key: string, content: ReactNode) => void
  remove: (key: string) => void
}

const PortalHostContext = createContext<PortalHostValue | null>(null)

// The named hosts of the app, by name.
const named = createHostRegistry<PortalHostValue>()

/** The highest elevation of a surface (a `Paper`'s 24), which no screen raises a view above. */
const TOP_ELEVATION = 24

// Over the whole of the host, taking no touch of its own: its children do. It stacks over every view of
// the screens, whatever they are raised by: on the top of the theme's stacking order (iOS stacks the
// views of a parent by `zIndex`, and an app bar's is the theme's `appBar`), and raised above any
// surface (Android draws a higher elevation over its siblings, whatever their `zIndex`). With no
// background it casts no shadow.
const PortalLayer = styled(View, { label: 'PortalLayer' })(
  {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    pointerEvents: 'box-none',
    elevation: TOP_ELEVATION,
  },
  ({ theme }: { theme: StyleTheme }) => ({ zIndex: Math.max(...Object.values(theme.zOrder)) })
)

/** The content of a host's portals, in the order they mounted, and the place it gives them. */
const useEntries = () => {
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
  const content = entries.map(([key, node]) => createElement(Fragment, { key }, node))
  return { entries, value, content }
}

/** A named host: its children, then the content of the portals that name it, where it stands. */
function NamedHost({ name, children }: { name: string; children?: ReactNode }) {
  const { value, content } = useEntries()
  useEffect(() => {
    named.set(name, value)
    return () => named.remove(name, value)
  }, [name, value])
  return createElement(Fragment, null, children, content)
}

/** The host at the root of the app: the content of the portals inside it, laid over its children. */
function RootHost({ children }: { children?: ReactNode }) {
  const { entries, value, content } = useEntries()
  return createElement(
    PortalHostContext.Provider,
    { value },
    children,
    entries.length > 0 && createElement(PortalLayer, null, content)
  )
}

/**
 * The place the portals inside it render into: render it once at the root of the app, inside its
 * `ThemeProvider`. Named, it is the place of the portals that name it, where it stands.
 */
export const PortalHost: Base<PortalHostProps> = ({ name, children }) =>
  name === undefined
    ? createElement(RootHost, null, children)
    : createElement(NamedHost, { name }, children)

/**
 * Renders its children into the nearest `PortalHost`, over the screens, or into the named host `host`
 * names; in place with no host around it, or with `disablePortal`. Nothing while a named one is not
 * there.
 */
export const BasePortal: Base<BasePortalProps> = ({ children, disablePortal, host: name }) => {
  const around = useContext(PortalHostContext)
  const namedHost = useNamedHost(named, name)
  const found = name === undefined ? around : namedHost
  const host = disablePortal ? null : found
  const key = useId()
  useEffect(() => {
    host?.set(key, children)
  }, [host, key, children])
  useEffect(() => () => host?.remove(key), [host, key])
  if (host) return null
  return disablePortal || name === undefined ? createElement(Fragment, null, children) : null
}
