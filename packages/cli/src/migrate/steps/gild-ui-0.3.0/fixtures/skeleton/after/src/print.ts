import { baseTheme, createTheme, lightTheme } from '@gild-ui/core/theme'
import { groupsOf } from './colors'

// A theme neither light nor dark by its name or its colour scheme, and one built elsewhere.
export const print = createTheme(baseTheme, {
  ...groupsOf(lightTheme),
  skeleton: { highlight: '#FFFFFFA6' },
})

const overrides = { ...groupsOf(lightTheme), skeleton: { highlight: '#FFFFFFA6' } }

export const paper = createTheme(baseTheme, overrides)
