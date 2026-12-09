import type { StorybookConfig } from '@storybook/react-vite'

// The package's own Storybook: only this package's stories, rendered against the
// shipped `lightTheme` and `darkTheme` (the toolbar's Theme, dark by default) - what an npm
// consumer sees before they theme anything.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
}
export default config
