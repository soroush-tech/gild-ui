import { ThemeProvider } from '@soroush.tech/design-system/theme'
import { editorTheme } from '../src/theme/editorTheme'

export const decorators = [
  (Story: () => JSX.Element) => (
    <ThemeProvider theme={editorTheme}>
      <Story />
    </ThemeProvider>
  ),
]
