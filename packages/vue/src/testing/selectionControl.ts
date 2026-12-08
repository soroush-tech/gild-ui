import { h, nextTick, type VNodeChild } from 'vue'
import type { Mock } from 'vitest'
import { Form } from '../Form'
import { FormControl } from '../FormControl'
import { FormHelperText } from '../FormHelperText'
import { mountThemed, must, rulesOf } from './css'

// What the tests of `Checkbox`, `Radio` and `Switch` check alike: a label around a hidden input, an
// icon (or track) and the label's text.

const input = () => must(document.querySelector('input'))
const root = () => must(document.querySelector('label'))
const icon = () => must(document.querySelector('label > span'))
const label = () => document.querySelector('label > span:last-child')

/**
 * Mounts `control` with a helper text in a disabled, required `FormControl` of `field` (its `id`
 * and more), in a `Form` of the `primary` text color and the `lg` size, and checks what the field
 * gives the input: its id, disabled and required state and description, and the faded root.
 */
export async function expectFieldOfFormControl(
  control: () => VNodeChild,
  field: { id: string } & Record<string, unknown>
): Promise<void> {
  mountThemed(() =>
    h(Form, { textColor: 'primary', size: 'lg' }, () =>
      h(FormControl, { ...field, disabled: true, required: true }, () => [
        control(),
        h(FormHelperText, null, () => 'Help'),
      ])
    )
  )
  await nextTick()
  expect(input().id).toBe(field.id)
  expect(input().disabled).toBe(true)
  expect(input().required).toBe(true)
  expect(input().getAttribute('aria-describedby')).toBe(`${field.id}-helper`)
  expect(rulesOf(root())).toContain('opacity:0.5')
}

/**
 * Checks where a control mounted with `class: 'mine'`, a `style` of opacity 0.25, `data-testid`,
 * `onFocus` and `slotProps` (`root.className: 'slot'`, `input['data-slot']`, `label['aria-hidden']`)
 * and an icon of margin 0 put them: the class and style on the root, the data and the listener on the
 * input.
 */
export function expectControlOverrides(testId: string, onFocus: Mock): void {
  expect(root().classList).toContain('mine')
  expect(root().classList).toContain('slot')
  expect(rulesOf(root())).toContain('opacity:0.25')
  expect(input().getAttribute('data-testid')).toBe(testId)
  expect(input().getAttribute('data-slot')).toBe('input')
  input().dispatchEvent(new FocusEvent('focus'))
  expect(onFocus).toHaveBeenCalled()
  expect(rulesOf(icon())).toContain('margin:0')
  expect(label()?.getAttribute('aria-hidden')).toBe('true')
}
