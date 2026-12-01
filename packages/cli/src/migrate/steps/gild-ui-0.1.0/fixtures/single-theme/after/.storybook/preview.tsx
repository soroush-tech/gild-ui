import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { editorTheme } from '../src/theme/editorTheme'
import { setup } from '../src/theme/setup'

setup()

export const decorators = [
  (Story: () => JSX.Element) => (
    <ThemeProvider theme={editorTheme}>
      <Story />
    </ThemeProvider>
  ),
]
