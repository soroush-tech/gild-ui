import { useLayoutEffect } from 'react'
import { useStyleValue } from '../engine/styleEngine'
import type { UseLiveNumber } from './liveNumber.types'

/** A live value of the engine at `value`, kept there: a style that holds it writes no rule as it changes. */
export const useLiveNumber: UseLiveNumber = (value) => {
  const [live, setLive] = useStyleValue(value)
  useLayoutEffect(() => setLive(value), [value, setLive])
  return live
}
