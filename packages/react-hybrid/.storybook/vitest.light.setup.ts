import { setProjectAnnotations } from '@storybook/react-vite'
import * as a11yAddonAnnotations from '@storybook/addon-a11y/preview'
import * as projectAnnotations from './preview'

// The light pass of the story tier: the same stories, play functions and a11y checks, with the
// toolbar's theme set to light (the default run is dark). See `vitest.setup.ts`.
setProjectAnnotations([
  projectAnnotations,
  a11yAddonAnnotations,
  { initialGlobals: { theme: 'light' } },
])
