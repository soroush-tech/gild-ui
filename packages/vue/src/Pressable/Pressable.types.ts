import type { ButtonHTMLAttributes } from 'vue'
import type { PressableOwnProps } from '@gild-ui/shared/props/Pressable'
import type { StyleOverride } from '../overrides'
import type { Slot, Tag } from '../props'

export type {
  PressableColor,
  PressableFeedback,
  PressableOwnerState,
  PressableSlot,
  PressableThemeConfig,
} from '@gild-ui/shared/props/Pressable'

/**
 * The props of `Pressable`: its own props, the attributes and listeners of the element in Vue's form,
 * and `as`, a tag or a component. `click`, `keydown` and `keyup` are its emits (below).
 */
export type PressableProps = PressableOwnProps &
  Omit<ButtonHTMLAttributes, keyof PressableOwnProps | 'style'> & {
    /**
     * Element to render. Default: `'div'` - which still behaves as a button (`role`, tab stop,
     * Enter/Space) because a `<button>` may not legally contain links, buttons, or block-level
     * content. Pass `'button'` for a native button when the content is phrasing-only, or any other tag
     * or component you need.
     */
    as?: Tag
    /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
    style?: StyleOverride
  }

/** The slots of the `Pressable` component: the content. */
export interface PressableSlots {
  default?: Slot
}

/**
 * What a `Pressable` emits: `click` on a press (not while disabled; Enter and Space press a shimmed
 * element), and `keydown` and `keyup` of its element.
 */
export type PressableEmits = {
  click: (event: MouseEvent) => true
  keydown: (event: KeyboardEvent) => true
  keyup: (event: KeyboardEvent) => true
}
