'use client'

import { useContext } from 'react'
import { themeDefault } from '@gild-ui/core/theme'
import type { FormControlOverrides, ResolvedFormControl } from '@gild-ui/shared/props/FormControl'
import { resolveFormControl } from '@gild-ui/shared/styles/FormControl'
import { useTheme } from '../engine/styleEngine'
import { FormContext } from '../Form/FormContext'
import { FormControlContext } from './FormControlContext'

export type { FormControlOverrides, ResolvedFormControl } from '@gild-ui/shared/props/FormControl'

/**
 * Merges a control's explicit props with FormControl and Form context.
 * Priority: explicit prop -> FormControl -> Form -> default.
 * `error` and `required` are field-only and never read from Form.
 */
export function useFormControl(overrides: FormControlOverrides = {}): ResolvedFormControl {
  const form = useContext(FormContext)
  const control = useContext(FormControlContext)
  const theme = useTheme()
  return resolveFormControl(overrides, control, form, themeDefault(theme, 'size', 'md'))
}
