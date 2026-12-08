import { styled } from 'umber-style/react'
import type { Base, BaseTextInputProps } from './types'

/** A field of text: an `input` on the web, or a `textarea` with `as`. */
export const BaseTextInput = styled('input', { label: 'TextInput' })() as Base<BaseTextInputProps>
