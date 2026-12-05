// The registration the step leaves to the person (THM-006), as an app adds it after the step: the
// themes the step took the annotations off type-check once they are the registered theme.
import type { themes } from './after/src/themesAnnotated'

declare module '@gild-ui/core/theme' {
  interface Register {
    themes: typeof themes
  }
}
