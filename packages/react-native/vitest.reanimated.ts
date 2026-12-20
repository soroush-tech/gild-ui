import { useEffect, useRef, useState } from 'react'

// The animation library and its worklets in the tests, in place of react-native-reanimated and
// react-native-worklets, which need a phone: what the motion hooks of `@gild-ui/react-native/motion`
// call, with a shared value as a plain holder of its value (a derived one worked out once), a reaction
// run after each render, and an animation that lands on its target at once.

/** A shared value: `value`, `get()` and `set()` read and write one holder. */
export interface SharedValue<T> {
  value: T
  get: () => T
  set: (value: T) => void
}

const sharedValue = <T>(initial: T): SharedValue<T> => {
  const holder = {
    value: initial,
    get: () => holder.value,
    set: (value: T) => {
      holder.value = value
    },
  }
  return holder
}

export function useSharedValue<T>(initial: T): SharedValue<T> {
  const [value] = useState(() => sharedValue(initial))
  return value
}

export function useDerivedValue<T>(compute: () => T): SharedValue<T> {
  return useSharedValue(compute())
}

export function useAnimatedReaction<T>(prepare: () => T, react: (current: T) => void) {
  useEffect(() => react(prepare()))
}

export function useAnimatedRef<T>() {
  return useRef<T>(null)
}

export const useAnimatedScrollHandler = (handler: unknown) => handler
export const withTiming = <T>(target: T) => target
export const withSpring = <T>(target: T) => target
export const withDelay = <T>(_delay: number, animation: T) => animation
export const cancelAnimation = () => {}
export const measure = () => null
export const scheduleOnRN = <A extends unknown[]>(run: (...args: A) => void, ...args: A) =>
  run(...args)
