import type { ButtonHTMLAttributes, ElementType } from 'react'
import type { StyleOverride } from '#overrides'
import type { PressableOwnProps } from '@gild-ui/shared/props/Pressable'

export type {
  PressableColor,
  PressableFeedback,
  PressableOwnerState,
  PressableSlot,
  PressableThemeConfig,
} from '@gild-ui/shared/props/Pressable'

export interface PressableProps
  extends Omit<ButtonHTMLAttributes<HTMLElement>, 'color' | 'style'>, PressableOwnProps {
  /**
   * Element to render. Default: `'div'` - which still behaves as a button
   * (`role`, tab stop, Enter/Space) because a `<button>` may not legally contain
   * links, buttons, or block-level content. Pass `'button'` for a native button
   * when the content is phrasing-only, or any other tag you need.
   */
  as?: ElementType
  /** Overrides the CSS of the root: an entry of `StyleSheet.create`, or a list of them. */
  style?: StyleOverride
}
