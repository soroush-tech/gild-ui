import { useLayoutEffect } from 'react'
import { useStyleValue } from '../engine/styleEngine'
import type { UseLivePercent } from './livePercent.types'

/** A live value of the engine at `percent`, kept there: a style that holds it writes no rule as it moves. */
export const useLivePercent: UseLivePercent = (percent) => {
  const [live, setLive] = useStyleValue(`${percent}%`)
  useLayoutEffect(() => setLive(`${percent}%`), [percent, setLive])
  return live
}
