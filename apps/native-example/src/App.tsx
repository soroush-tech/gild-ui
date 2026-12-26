import { useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { Direction } from '@gild-ui/react-native/Direction'
import { Providers } from './theme/Providers'
import { setup } from './theme/setup'
import themes from './theme/themes'
import { Showcase } from './showcase/Showcase'

// The one call before the first render.
setup()

export default function App() {
  const [scheme, setScheme] = useState<keyof typeof themes>('light')
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr')
  return (
    <Providers theme={themes[scheme]}>
      <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
      <Direction dir={dir}>
        <Showcase
          scheme={scheme}
          dir={dir}
          onSwitch={() => setScheme(scheme === 'light' ? 'dark' : 'light')}
          onDirection={() => setDir(dir === 'ltr' ? 'rtl' : 'ltr')}
        />
      </Direction>
    </Providers>
  )
}
