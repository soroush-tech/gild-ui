import { useState, type ChangeEvent } from 'react'
import type { StyleTheme, Theme } from '@gild-ui/shared/theme/themes'

// What Checkbox, Radio and Switch share on a phone: a platform `Pressable` with the role of the
// control, its checked state and the change the web's `onChange` gets. Their marks are `marks.tsx`.

/** The root keeps its look props off the platform view, but `disabled`, which stops the presses. */
export const controlRootShouldForwardProp = (filter: (prop: string) => boolean) => (prop: string) =>
  prop === 'disabled' || filter(prop)

/** A row of the icon (or the track) and the label, the size of its content, dimmed when disabled. */
export const controlRootStyles = ({
  theme,
  disabled,
  fullWidth,
}: {
  theme: StyleTheme
  disabled?: boolean
  fullWidth?: boolean
}) => ({
  flexDirection: 'row',
  alignItems: 'center',
  alignSelf: fullWidth ? 'stretch' : 'flex-start',
  gap: theme.space[1],
  ...(disabled && { opacity: 0.5 }),
})

/** The box an icon is drawn in: `theme.icon[size]`, square, its drawing centered. */
export const controlIconStyles = ({
  theme,
  size,
}: {
  theme: StyleTheme
  size: keyof Theme['sizes']
}) => ({
  width: theme.icon[size],
  height: theme.icon[size],
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
})

/** The label takes its tone to draw with: a phone's text does not inherit the control's color. */
export const controlLabelShouldForwardProp = (prop: string) => prop !== 'tone'

export const controlLabelStyles = ({ tone }: { tone: string }) => ({ color: tone })

/**
 * The checked state of a control: `checked` when the app gives it, else its own, which starts at
 * `initial` and follows each toggle.
 */
export function useChecked(checked: boolean | undefined, initial: boolean) {
  const [own, setOwn] = useState(initial)
  return [checked ?? own, setOwn] as const
}

/** What the web's `onChange` reads, from a press: `event.target` is the control's state, as an input's. */
export const changeEvent = (
  press: object,
  target: { checked: boolean; name?: string; value?: unknown; id?: string }
) => ({ ...press, target, currentTarget: target }) as unknown as ChangeEvent<HTMLInputElement>
