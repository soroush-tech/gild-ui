import type { StorybookConfig } from '@storybook/vue3-vite'

// The package's own Storybook, set up as `@gild-ui/react`'s: only this package's stories, rendered
// against the shipped `lightTheme` and `darkTheme` (the toolbar's Theme, dark by default) - what an npm
// consumer sees before they theme anything. Its build is the second Chromatic surface
// (`.github/workflows/chromatic.yml`), each story in the modes the preview's `chromatic.modes` names.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|mjs|ts)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/vue3-vite',
    // No docgen: `vue-component-meta` reads the TypeScript JS API, which TypeScript 7 has none of, and
    // `vue-docgen-api` is deprecated. Each story's argTypes say what its controls are, as React's do.
    options: { docgen: false },
  },
}
export default config
