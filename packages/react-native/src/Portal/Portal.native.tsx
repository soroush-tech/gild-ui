import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { styled } from '@gild-ui/react-core/style/styled'
import { useTheme } from '@gild-ui/react-core/styleEngine'
import type { PortalProps } from '@gild-ui/react-core/Portal/Portal.types'

// A phone has no document to render into: the phone's Portal renders its content into a `PortalHost`,
// which the app renders once at its root, around the screens, inside its `ThemeProvider`. The host lays
// what the portals give it over the screens, in the order they mounted, and lets a touch through where
// none of them is. With no host around it, a Portal renders its content in place.

/** What a host gives the portals inside it: a place for the content of each, by its key. */
interface PortalHostValue {
  set: (key: string, content: ReactNode) => void
  remove: (key: string) => void
}

const PortalHostContext = createContext<PortalHostValue | null>(null)

/** The highest elevation of a surface (a `Paper`'s 24), which no screen raises a view above. */
const TOP_ELEVATION = 24

// Over the whole of the host, taking no touch of its own: its children do. It stacks over every view of
// the screens, whatever they are raised by: on the top of the theme's stacking order (iOS stacks the
// views of a parent by `zIndex`, and an app bar's is the theme's `appBar`), and raised above any
// surface (Android draws a higher elevation over its siblings, whatever their `zIndex`). With no
// background it casts no shadow.
const PortalLayer = styled('div', {
  label: 'PortalLayer',
  shouldForwardProp: (prop) => prop !== 'layer',
})<{ layer: number }>(
  {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    pointerEvents: 'box-none',
    elevation: TOP_ELEVATION,
  },
  ({ layer }: { layer: number }) => ({ zIndex: layer })
)

export interface PortalHostProps {
  /** The app: its screens, which the content of the portals is laid over. */
  children?: ReactNode
}

/**
 * @description The place the portals inside it render into, on a phone: render it once at the root of
 * the app, inside its `ThemeProvider`. Not on the web, where a portal renders into the document.
 */
export function PortalHost({ children }: Readonly<PortalHostProps>) {
  const theme = useTheme()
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
  return (
    <PortalHostContext.Provider value={value}>
      {children}
      {entries.length > 0 && (
        <PortalLayer layer={Math.max(...Object.values(theme.zOrder))}>
          {entries.map(([key, content]) => (
            <Fragment key={key}>{content}</Fragment>
          ))}
        </PortalLayer>
      )}
    </PortalHostContext.Provider>
  )
}

/**
 * @description Renders its children into the nearest `PortalHost`, over the screens, or in place when
 * there is none. `container` names an element of a document, which a phone has not: it is accepted and
 * not used.
 */
export function Portal({ children }: Readonly<PortalProps>) {
  const host = useContext(PortalHostContext)
  const key = useId()
  useEffect(() => {
    host?.set(key, children)
  }, [host, key, children])
  useEffect(() => () => host?.remove(key), [host, key])
  return host ? null : <>{children}</>
}
