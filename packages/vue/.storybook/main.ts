import type { StorybookConfig } from '@storybook/vue3-vite'

// The package's own Storybook, set up as `@gild-ui/react`'s: only this package's stories, rendered
// against the shipped `lightTheme` and `darkTheme` (the toolbar's Theme, dark by default) - what an npm
// consumer sees before they theme anything.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|mjs|ts)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/vue3-vite',
    // No docgen: `vue-component-meta` reads the TypeScript JS API, which TypeScript 7 has none of, and
    // `vue-docgen-api` is deprecated. Each story's argTypes say what its controls are, as React's do.
    options: { docgen: false },
  },
  // Nor the docgen of the server, which reads the same API for Vue.
  features: { docgenServer: false },
  // Vue's compile-time flags, set as Vue's defaults say, so the bundle states them and Vue does not
  // warn on every story that they are undefined.
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    // The aliases are the `paths` of tsconfig.json, read by Vite (the `imports` skill).
    resolve: { ...viteConfig.resolve, tsconfigPaths: true },
    define: {
      ...viteConfig.define,
      __VUE_OPTIONS_API__: 'true',
      __VUE_PROD_DEVTOOLS__: 'false',
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
  }),
}
export default config
