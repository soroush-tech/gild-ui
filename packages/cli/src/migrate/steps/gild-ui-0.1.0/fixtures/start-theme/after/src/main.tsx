import { createRoot } from 'react-dom/client'
import { ThemeModeProvider } from './theme/ThemeModeProvider'
import { Page } from './Page'
import { setup } from './theme/setup'

setup()

createRoot(document.getElementById('root')!).render(
  <ThemeModeProvider>
    <Page />
  </ThemeModeProvider>
)
