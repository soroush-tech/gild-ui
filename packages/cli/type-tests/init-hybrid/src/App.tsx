// The entry an app of React Native writes, wired as init's closing lines say: setup() first, and
// what the root renders inside Providers.
import { Button } from '@gild-ui/react-hybrid/Button'
import { useSwitchTheme } from '@gild-ui/react-hybrid/useSwitchTheme'
import { Providers } from './theme/Providers'
import { setup } from './theme/setup'

setup()

function SchemeButton() {
  const [name, setTheme] = useSwitchTheme()
  return (
    <Button onClick={() => setTheme(name === 'dark' ? 'light' : 'dark')}>Switch the theme</Button>
  )
}

export default function App() {
  return (
    <Providers defaultTheme="system">
      <SchemeButton />
    </Providers>
  )
}
