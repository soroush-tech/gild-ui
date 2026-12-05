import type { StorybookConfig } from '@storybook/react-vite'

// The package's own Storybook: only this package's stories, rendered against the
// shipped `baseTheme` - what an npm consumer sees before they theme anything. Its build
// is the Chromatic surface (`.github/workflows/chromatic.yml`), each story in the modes
// the preview's `chromatic.modes` names.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  // Stories reference `/soroush.svg` as their demo image; the app serves it from its
  // own `public/`, so the package keeps a light placeholder under the same name.
  staticDirs: ['./public'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
}
export default config
