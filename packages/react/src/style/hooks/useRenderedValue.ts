import { useStyleValue, type LiveValue } from '@gild-ui/react-core/style/styled'

/**
 * A number a style reads through a CSS variable, set to `value` as the component renders: a style that
 * holds it is one class whatever `value` is, so a value that changes often (a progress) writes no rule.
 * It needs no effect, so a server component calls it too, where the reference's fallback is the number
 * it renders. A number that is not finite (a ring whose `max` is 0) is 0, which the engine takes.
 */
export function useRenderedValue(value: number, unit: string): LiveValue {
  const number = Number.isFinite(value) ? value : 0
  const [live, setLive] = useStyleValue(number, unit)
  if (live.get() !== number) setLive(number)
  return live
}
