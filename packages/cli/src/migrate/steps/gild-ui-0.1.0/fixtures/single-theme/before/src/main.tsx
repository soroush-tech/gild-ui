import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@soroush.tech/design-system/theme'
import { Button } from '@soroush.tech/design-system/Button'
import { editorTheme } from './theme/editorTheme'
import { GlobalStyles } from './theme/GlobalStyles'

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={editorTheme}>
    <GlobalStyles />
    <Button>Save</Button>
  </ThemeProvider>
)
