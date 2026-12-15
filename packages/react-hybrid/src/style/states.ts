import { at, state, type SharedProperties, type SharedStyleObject } from '../engine/styleEngine'

/** The states a style can follow: the pointer over it, a press, the keyboard's focus, and disabled. */
export type StateName = 'hovered' | 'pressed' | 'focused' | 'disabled'

/**
 * A style while the element is in a state: `&:hover`, `&:active`, `&:focus-visible` or `:disabled` on
 * the web, and the state a phone's pressable reports. Its body is typed as what both platforms draw,
 * which the engine's own `at(state(...))` does not check; a look one platform alone draws goes in that
 * platform's part, with `at(state(...))` there.
 */
export const onState = (name: StateName, style: SharedProperties): SharedStyleObject =>
  at(state(name), style as Parameters<typeof at>[1]) as SharedStyleObject

/**
 * Names the states a root's function styles read, in an object style: a phone keeps the hover and the
 * focus of an element only when an object style names them, and reports a press to the styles only
 * when they name it.
 */
export const namesStates = (...names: StateName[]): SharedStyleObject =>
  Object.assign({}, ...names.map((name) => onState(name, {})))

/**
 * The keyboard's focus ring: a solid outline of `color`, `offset` pixels out, while the element has
 * the keyboard's focus (`:focus-visible` on the web, a hardware keyboard's focus on a phone), and none
 * at rest, so a press draws none.
 */
export const focusRing = (color: string, offset: number): SharedStyleObject => ({
  web: { outlineStyle: 'none' },
  ...onState('focused', {
    outlineWidth: 2,
    outlineStyle: 'solid',
    outlineColor: color,
    outlineOffset: offset,
  }),
})
