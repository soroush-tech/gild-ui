import { useSyncExternalStore } from 'react'

// The named places of the portals (`<PortalHost name>`), kept by name: a portal that names one
// (`<BasePortal host>`) need not be inside it, as the item of a rail is not inside the panel beside it.
// Each twin of `Portal` keeps its own (an element on the web, a phone's host); a run loads one twin.

/** The named hosts of one platform, by name, and who listens for them to come and go. */
export interface HostRegistry<T> {
  /** The host of this name, if there is one. */
  get: (name: string) => T | undefined
  /** `host` is the place of this name from now on. */
  set: (name: string, host: T) => void
  /** `host` is no longer the place of this name, if it still is. */
  remove: (name: string, host: T) => void
  /** Calls `listener` each time a host comes or goes; returns the call that stops it. */
  subscribe: (listener: () => void) => () => void
}

/** A registry of named hosts, empty. */
export const createHostRegistry = <T>(): HostRegistry<T> => {
  const hosts = new Map<string, T>()
  const listeners = new Set<() => void>()
  const notify = () => {
    for (const listener of listeners) listener()
  }
  return {
    get: (name) => hosts.get(name),
    set: (name, host) => {
      hosts.set(name, host)
      notify()
    },
    remove: (name, host) => {
      if (hosts.get(name) !== host) return
      hosts.delete(name)
      notify()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

/** The host of `name` in `registry`, followed as it comes and goes; none without a name, and none on a server. */
export const useNamedHost = <T>(registry: HostRegistry<T>, name: string | undefined) =>
  useSyncExternalStore(
    registry.subscribe,
    () => (name === undefined ? undefined : registry.get(name)),
    () => undefined
  )
