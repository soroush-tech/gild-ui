import type { SharedStyleObject, SharedStyleResult } from '../engine/styleEngine'

/**
 * A style-prop parser (`space`, `layout`, ...) of `@soroush.tech/styled-system` as `styled` takes it:
 * the props in, a shared style out. The parsers write the web's CSS, typed by their own CSS types; what
 * a phone cannot draw (`display: 'grid'`, `vw`) the binding for phones drops with a development warning.
 */
export type SystemParser = (props: object) => SharedStyleResult

/** A component's style-prop parsers (`viewSystemProps`, ...) as `styled` takes them. */
export const systemParsers = (parsers: readonly unknown[]): readonly SystemParser[] =>
  parsers as readonly SystemParser[]

/**
 * Style-prop parsers whose props only the web draws (`typography` on a pressable, the CSS grid's
 * `grid`): their styles go in the `web` part, so a phone reads none of them and warns of none.
 */
export const onWeb = (parsers: readonly unknown[]): readonly SystemParser[] =>
  systemParsers(parsers).map(
    (parser) => (props: object) =>
      ({ web: parser(props) as SharedStyleObject['web'] }) as SharedStyleObject
  )
