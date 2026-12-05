// The registration of the themes of `themesAnnotated.ts`, as an app whose themes are in that file has
// it (the step writes it in the first file that collects the themes, `theme.ts` here): the themes the
// step took the annotations off type-check once they are the registered theme.
import type { themes } from './after/src/themesAnnotated'

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
