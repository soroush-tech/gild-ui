import type {
  ChangeEvent,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  MouseEvent,
  ReactNode,
} from 'react'
import type { Attributes } from '@gild-ui/shared/dom/splitAttributes'
import type { StyleOverride } from '../style/overrides'
import type { Base, PressEvent } from './types'

/** The input a control is on the web: a checkbox (a switch too) or a radio. */
export type ControlType = 'checkbox' | 'radio'

/** The role of a control: its input's, or `switch`. */
export type ControlRole = ControlType | 'switch'

/** The value a control's input submits, and its change tells. */
export type ControlValue = string | number | readonly string[]

/** What the input of a control takes on the web: its attributes and handlers, a `style` of a sheet and a class. */
export type ControlInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'style'> &
  Attributes & { style?: StyleOverride }

/**
 * The props of `ControlRoot`: a label's attributes of the web (the root's class and style), the input of
 * the control and its state. On the web it is a `<label>` around a visually hidden native `<input>` that
 * holds the state (`checked` and `defaultChecked` as given), so the form, the keyboard and the screen
 * reader work as the platform's. On a phone it is the platform's pressable with the role and the state
 * (`isChecked`); a press does what a click does to the web's input of `type`, and its change has
 * `event.target` as an input's: `{ checked, name, value, id }`.
 */
export interface ControlRootProps extends Omit<
  LabelHTMLAttributes<HTMLLabelElement>,
  'onChange' | 'style' | 'role'
> {
  /** The web's input: `checkbox` toggles, `radio` is chosen and stays chosen. */
  type: ControlType
  /** The role, when it is not the input's: `switch`. On the web Enter toggles a switch, as Space does. Default: `type`. */
  role?: ControlRole
  /** The web input's `checked`, when the app controls it. */
  checked?: boolean
  /** The web input's `defaultChecked`. */
  defaultChecked?: boolean
  /**
   * The state as the component holds it: a phone tells it (`aria-checked`) and a press changes it. The
   * web's input keeps its own, from `checked` and `defaultChecked`.
   */
  isChecked: boolean
  /** Neither checked nor not: the input's `indeterminate` on the web, `aria-checked="mixed"` on a phone. */
  indeterminate?: boolean
  disabled?: boolean
  /** The web input's `required`; a phone has no form. */
  required?: boolean
  name?: string
  value?: ControlValue
  /** The web input's `id`, which a `FormLabel` names it by; a phone's change tells it. */
  id?: string
  /**
   * The input's own props on the web (its `data-*` and `aria-*` attributes, handlers, `style` and
   * `className`); on a phone its `aria-*` attributes and `data-testid` are the pressable's, but
   * `aria-describedby`, which a phone has not, and its `onFocus` and `onBlur` follow a hardware
   * keyboard's focus.
   */
  inputProps?: ControlInputProps
  /** A name for the screen reader alone: a visually hidden text in the label on the web, `aria-label` on a phone. */
  label?: string
  /** The `className` and `style` of the web's hidden text of `label`. */
  labelProps?: { className?: string; style?: StyleOverride }
  /**
   * The key of `theme.components` whose looks the web's hidden elements take: its
   * `styleOverrides.input` the input, and `styleOverrides.text` the text of `label`. A phone has neither
   * element, and ignores it.
   */
  themeName?: string
  /** The id of the text that names it, on a phone, unless its `aria-labelledby` says another; the web's label is the element around it. */
  labelledBy?: string
  /** A press: a pointer's click of its input on the web (a key's click is none), a press on a phone. Called before the change. */
  onPress?: (event: MouseEvent<HTMLInputElement>) => void
  /** The state changes: the input's change on the web, the change a press makes on a phone. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  /** A finger goes down on it, on a phone; the web has its hover. */
  onPressIn?: (event: PressEvent) => void
  /** The finger lifts or leaves, on a phone. */
  onPressOut?: (event: PressEvent) => void
  /** What it shows: the drawing of its state and its label. */
  children?: ReactNode
}

/** The declared type of `ControlRoot`, on both platforms. */
export type ControlRootComponent = Base<ControlRootProps>
