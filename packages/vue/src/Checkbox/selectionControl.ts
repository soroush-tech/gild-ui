import { nextTick, ref, type Ref } from 'vue'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'

// What Checkbox, Radio and Switch share in Vue: where their attributes go, and an input whose checked
// state the component owns.

const isListener = (key: string) => /^on[A-Z]/.test(key)

/**
 * The attributes of a control in two: those of its input, the element with the role (`data-*`,
 * `aria-*` and the listeners), and the rest, of its root (`class` and the style props, in the order
 * they were given).
 */
export function splitControlAttributes(attrs: Readonly<Record<string, unknown>>) {
  const [attributes, rest] = splitAttributes<Record<string, unknown>>(attrs)
  const input: Record<string, unknown> = { ...attributes }
  const root: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(rest)) {
    if (isListener(key)) input[key] = value
    else root[key] = value
  }
  return { input, root }
}

/**
 * The native input of a control and its checked state as the component says it: after the user
 * toggles it, the input is set back to that state, which only changes when the app changes it (a
 * controlled control, as on the web) or the component's own state follows the input.
 */
export function useControlInput(checked: () => boolean | undefined) {
  const input: Ref<HTMLInputElement | null> = ref(null)
  const restore = () =>
    nextTick(() => {
      const state = checked()
      if (state !== undefined && input.value) input.value.checked = state
    })
  return { input, restore }
}

/** Whether the input an event came from is checked. */
export const isEventChecked = (event: Event) => (event.target as HTMLInputElement).checked
