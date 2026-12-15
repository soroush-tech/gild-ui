import type { SyntheticEvent } from 'react'

// The declaration of the seam that turns what a user does to an element into what a component means by
// it: its web file and its `.native` file are both annotated with these types.

/** What a component means by what is done to its trigger; each is called with the platform's event. */
export interface TriggerIntents {
  /** A pointer comes to rest on it: the mouse on the web, a phone's pointer device (`onHoverIn`). */
  onHoverStart?: (event: SyntheticEvent) => void
  /** The pointer leaves it. */
  onHoverEnd?: (event: SyntheticEvent) => void
  /** The keyboard's focus comes to it (`:focus-visible`), on the web; a phone has none. */
  onKeyboardFocus?: (event: SyntheticEvent) => void
  /** The focus leaves it, on the web. */
  onFocusLeave?: (event: SyntheticEvent) => void
  /**
   * A finger holds it, with how long to wait still before it counts: a touch's start on the web (wait
   * `holdDelay`), a phone's long press once `holdDelay` has passed (wait none).
   */
  onHold?: (event: SyntheticEvent, delay: number) => void
  /** The finger that held it lifts. */
  onHoldEnd?: (event: SyntheticEvent) => void
  /** A press with the mouse or a pen starts, on the web (a touch is a hold); a phone has none. */
  onMousePress?: (event: SyntheticEvent) => void
  /** A short press: a click on the web, a press on a phone (which makes a view pressable). */
  onTap?: (event: SyntheticEvent) => void
  /** The user is at it: the pointer or the focus on the web, a finger down on a phone. */
  onEngage?: (event: SyntheticEvent) => void
  /** The user has left it: the pointer and the focus on the web, the finger up on a phone. */
  onRelease?: (event: SyntheticEvent) => void
}

/** How long a finger holds before a hold counts, in milliseconds. */
export interface TriggerOptions {
  holdDelay?: number
}

/**
 * The handlers of the platform for the intents given, to spread on the element (a phone's long press
 * and its hover need its pressable). Only the intents given are listened for. A hook by its name only:
 * it keeps nothing, so the handlers it is given may read refs.
 */
export type UseTriggerEvents = (
  intents: TriggerIntents,
  options?: TriggerOptions
) => Record<string, unknown>

/** Whether a child takes the trigger's handlers itself: on the web any element does; on a phone a pressable one (`onClick` or `onPress`). */
export type IsTriggerTarget = (props: Readonly<Record<string, unknown>>) => boolean
