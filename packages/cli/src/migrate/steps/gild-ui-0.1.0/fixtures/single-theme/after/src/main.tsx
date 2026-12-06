import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { Button } from '@gild-ui/react/Button'
import { editorTheme } from './theme/editorTheme'
import { GlobalStyles } from './theme/GlobalStyles'
import { setup } from './theme/setup'

setup()

createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={editorTheme}>
    <GlobalStyles />
    <Button>Save</Button>
  </ThemeProvider>
)
