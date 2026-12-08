import { createElement } from 'react'
import type { HiddenInputComponent, HiddenInputProps } from './HiddenInput.types'

/** A value a form sends with no field to show: the web's hidden `input`. */
export const HiddenInput: HiddenInputComponent = ({ name, value }: HiddenInputProps) =>
  createElement('input', { type: 'hidden', name, value })
