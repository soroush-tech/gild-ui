import { useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { Providers } from './theme/Providers'
import { setup } from './theme/setup'
import themes from './theme/themes'
import { Screen } from './Screen'

// The one call before the first render.
setup()

export default function App() {
  const [scheme, setScheme] = useState<keyof typeof themes>('light')
  return (
    <Providers theme={themes[scheme]}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <Screen scheme={scheme} onSwitch={() => setScheme(scheme === 'light' ? 'dark' : 'light')} />
    </Providers>
  )
}
