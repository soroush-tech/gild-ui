import { styled } from 'umber-style/react'
import type { FormHostComponent } from './FormHost.types'

/** A form: the web's `form` element, which submits itself (a submit button, the return key in a field). */
export const FormHost = styled('form', { label: 'Form' })() as FormHostComponent
