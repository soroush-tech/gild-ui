import './theme/setup'
import { createRoot } from 'react-dom/client'
import { ThemeModeProvider } from './theme/ThemeModeProvider'
import { Page } from './Page'

createRoot(document.getElementById('root')!).render(
  <ThemeModeProvider>
    <Page />
  </ThemeModeProvider>
)
