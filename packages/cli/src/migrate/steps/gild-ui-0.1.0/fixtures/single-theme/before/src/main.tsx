import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@soroush.tech/design-system/theme'
import { Button } from '@soroush.tech/design-system/Button'
import { editorTheme } from './theme/editorTheme'

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={editorTheme}>
    <Button>Save</Button>
  </ThemeProvider>
)
