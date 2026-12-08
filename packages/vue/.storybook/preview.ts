import type { Preview } from '@storybook/vue3-vite'
import { h } from 'vue'
import isChromatic from 'chromatic/isChromatic'
import { darkTheme, lightTheme } from '@gild-ui/core/theme'
import { Global, type StyleTheme } from '@gild-ui/vue'
import { ThemeProvider } from '@gild-ui/vue/ThemeProvider'
import { configure, rtl } from '@gild-ui/vue/engine'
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

// The toolbar's values travel in the preview's URL (`globals=direction:rtl;rtlPlugin:on`), as
// Chromatic loads each mode and as a shared link opens: the plugin is read from there first, so a
// preview loaded in a mode is configured for it with no reload, else from the tab's last choice.
const PLUGIN_GLOBAL = /(^|;)rtlPlugin:(on|off)(?=;|$)/

const readUrlPlugin = (): boolean | undefined => {
  const globals = new URLSearchParams(window.location.search).get('globals') ?? ''
  const value = PLUGIN_GLOBAL.exec(globals)?.[2]
  return value === undefined ? undefined : value === 'on'
}

/** The preview's URL with the plugin's value in its globals, so a reload keeps the new choice. */
const withPlugin = (isOn: boolean): string => {
  const url = new URL(window.location.href)
  const globals = url.searchParams.get('globals') ?? ''
  const value = `rtlPlugin:${isOn ? 'on' : 'off'}`
  const next = PLUGIN_GLOBAL.test(globals)
    ? globals.replace(PLUGIN_GLOBAL, `$1${value}`)
    : [globals, value].filter(Boolean).join(';')
  url.searchParams.set('globals', next)
  return url.toString()
}

const urlPlugin = typeof window === 'undefined' ? undefined : readUrlPlugin()
const isPluginOn = typeof window !== 'undefined' && (urlPlugin ?? readPlugin())

// The engine is configured once, before a story defines a styled component, with the dark theme:
// the toolbar's theme is the provider's, which decides what renders.
configure({ serverTheme: darkTheme, ...(isPluginOn && { plugins: [rtl()] }) })

// Each story is drawn on its theme's background, on its own page (the preview's body) and in its
// frame on a docs page; the rest of a docs page keeps Storybook's look. Written as a rule of the
// story's own, as the frame is outside the story: the value is the theme's, never a variable.
const storyFrame = (selector: string, color: string) => ({ [selector]: { background: color } })

// Font-family is consumer policy, not part of the reset - the site loads the webfonts itself. Here
// only the family is applied, so text falls back to the generic stack in `theme.fonts`, which is
// exactly what an unstyled consumer gets.
const fontFamily = (theme: StyleTheme) => ({ html: { fontFamily: theme.fonts.body } })

// The base reset of `@gild-ui/react`'s Storybook (its `globalStyles`), so a story here and its twin
// there are drawn on the same page: box-sizing, the margin and table resets, the body's colors.
const reset = (theme: StyleTheme) => ({
  '*, *::before, *::after': { boxSizing: 'border-box' },
  'html, body': { margin: 0, padding: 0 },
  html: {
    lineHeight: 1.15,
    WebkitTextSizeAdjust: '100%',
    tabSize: 4,
    colorScheme: theme.colorScheme,
    fontSynthesis: 'none',
    textRendering: 'optimizeLegibility',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  },
  body: { background: theme.background.primary, color: theme.text.initial },
  'p, h1, h2, h3, h4, h5, h6': { margin: 0, fontWeight: 'inherit', marginBlockEnd: '0.5em' },
  textarea: { overflow: 'auto' },
  table: { borderCollapse: 'collapse', borderSpacing: 0 },
  'td, th': { padding: 0 },
})

const preview: Preview = {
  parameters: {
    // The decorator paints the story's frame in the toolbar theme's background (`storyFrame`).
    backgrounds: { disable: true },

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

    // Chromatic captures every story in each mode: left to right in both themes; right to left,
    // without the plugin and with it, in the dark theme only - the direction changes no color, and
    // the plugin changes nothing left to right.
    chromatic: {
      modes: {
        'left to right, light': { theme: 'light', direction: 'ltr', rtlPlugin: 'off' },
        'left to right, dark': { theme: 'dark', direction: 'ltr', rtlPlugin: 'off' },
        'right to left': { theme: 'dark', direction: 'rtl', rtlPlugin: 'off' },
        'right to left, rtl() plugin': { theme: 'dark', direction: 'rtl', rtlPlugin: 'on' },
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'The theme the stories render in',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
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
  initialGlobals: { theme: 'dark', direction: 'ltr', rtlPlugin: 'off' },
  decorators: [
    (story, { globals, viewMode, id }) => {
      const isOn = globals.rtlPlugin === 'on'
      // Configured the other way: keep the choice and load the preview again, configured with it -
      // never inside Chromatic, which loads each mode with its values in the URL already.
      if (isOn !== isPluginOn && !isChromatic()) {
        writePlugin(isOn)
        window.location.replace(withPlugin(isOn))
        return { render: () => null }
      }
      const theme = globals.theme === 'light' ? lightTheme : darkTheme
      const frame =
        viewMode === 'docs'
          ? `#anchor--${id} .docs-story, #anchor--primary--${id} .docs-story`
          : '.sb-show-main'
      const Story = story()
      return {
        render: () =>
          h(PageDirection, { dir: globals.direction === 'rtl' ? 'rtl' : 'ltr' }, () =>
            h(ThemeProvider, { theme }, () => [
              h(Global, {
                styles: [fontFamily, reset, storyFrame(frame, theme.background.default)],
              }),
              h(Story),
            ])
          ),
      }
    },
  ],
}

export default preview
