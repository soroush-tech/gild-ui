import '../src/theme/setup'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { editorTheme } from '../src/theme/editorTheme'

export const decorators = [
  (Story: () => JSX.Element) => (
    <ThemeProvider theme={editorTheme}>
      <Story />
    </ThemeProvider>
  ),
]
