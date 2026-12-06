import { baseTheme, createTheme } from '@soroush.tech/design-system/theme'
import type { Theme } from '@soroush.tech/design-system'

// The one theme of the app.
export const editorTheme: Theme = createTheme(baseTheme, { name: 'editor' })
