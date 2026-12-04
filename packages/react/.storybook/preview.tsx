import type { Preview } from '@storybook/react-vite'
import { ThemeProvider } from '@gild-ui/react/ThemeProvider'
import { baseTheme, type Theme } from '@gild-ui/core/theme'
import { Global } from '@gild-ui/react/Global'
import { configure, globalStyles, rtl } from '@gild-ui/react/engine'
import { css } from '@gild-ui/react/css'
import { PageDirection } from './PageDirection'

// The toolbar's "rtl() plugin" choice, kept for this tab: the engine is configured once, so turning
// the plugin on or off reloads the preview, which reads it back here.
const PLUGIN_KEY = 'gild-ui:storybook:rtl-plugin'

const readPlugin = (): boolean => {
  try {
    return sessionStorage.getItem(PLUGIN_KEY) === 'on'
  } catch {
    return false
  }
}

/** Keeps the choice and reports whether it was kept - with no storage, there is nothing to reload into. */
const writePlugin = (isOn: boolean): boolean => {
  try {
    sessionStorage.setItem(PLUGIN_KEY, isOn ? 'on' : 'off')
    return readPlugin() === isOn
  } catch {
    return false
  }
}

const isPluginOn = typeof window !== 'undefined' && readPlugin()

// The engine is configured once, before a story defines a styled component.
configure({ serverTheme: baseTheme, ...(isPluginOn && { plugins: [rtl()] }) })

// Font-family is consumer policy, not part of the package's reset - the site loads the
// webfonts itself. Here only the family is applied, so text falls back to the generic
// stack in `theme.fonts`, which is exactly what an unstyled consumer gets.
const fontFamily = (theme: Theme) => css`
  html {
    font-family: ${theme.fonts.body};
  }
`

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'error',
    },
  },
  globalTypes: {
    direction: {
      description: 'The page writing direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' },
        ],
        dynamicTitle: true,
      },
    },
    rtlPlugin: {
      description: 'Whether the engine is configured with rtl(), which mirrors physical properties',
      toolbar: {
        title: 'rtl() plugin',
        icon: 'switchalt',
        items: [
          { value: 'off', title: 'rtl() plugin off' },
          { value: 'on', title: 'rtl() plugin on' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { direction: 'ltr', rtlPlugin: 'off' },
  decorators: [
    (Story, { globals }) => {
      const isOn = globals.rtlPlugin === 'on'
      // Configured the other way: keep the choice and load the preview again, configured with it.
      if (isOn !== isPluginOn && writePlugin(isOn)) {
        window.location.reload()
        return <></>
      }
      return (
        <PageDirection dir={globals.direction === 'rtl' ? 'rtl' : 'ltr'}>
          <ThemeProvider theme={baseTheme}>
            <Global styles={[fontFamily, globalStyles]} />
            <Story />
          </ThemeProvider>
        </PageDirection>
      )
    },
  ],
}

export default preview
