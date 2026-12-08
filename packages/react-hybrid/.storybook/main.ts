import type { StorybookConfig } from '@storybook/react-vite'

// The package's own Storybook, set up as `@gild-ui/react`'s: the web build of its components - only
// this package's stories, rendered against the shipped `lightTheme` and `darkTheme` (the toolbar's
// Theme, dark by default), what an npm consumer sees on the web before they theme anything. Its build is
// the third Chromatic surface (`.github/workflows/chromatic.yml`), each story in the modes the
// preview's `chromatic.modes` names.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
}
export default config
