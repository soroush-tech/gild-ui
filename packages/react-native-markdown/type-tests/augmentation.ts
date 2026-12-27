// Type-level test: the markdown package's `theme.components` slots and `theme.syntax` must reach
// consumers through the PUBLISHED d.ts. Runs via `pnpm test:types` (builds dist first, then typechecks
// this isolated program). Guards that importing the package barrel pulls in the
// `declare module '@gild-ui/react-native'` augmentation and the core's `theme.syntax` (`@gild-ui/core/syntax`),
// so `theme.components.MarkdownPreview` and `theme.syntax` type-check for npm consumers.
import '@gild-ui/react-native-markdown'
import type { ThemeComponents } from '@gild-ui/react-native'
import { baseTheme, createTheme, darkTheme, type Theme } from '@gild-ui/core/theme'

// The two named roots the package registers resolve to configurable component slots.
export const preview: ThemeComponents['MarkdownPreview'] = {
  styleOverrides: { root: { lineHeight: 1.6 } },
}
export const codeBlock: ThemeComponents['CodeBlock'] = {
  styleOverrides: { root: { opacity: 1 }, surface: { padding: 8 } },
}

// A slot `CodeBlock` never declared still errors.
export const bogus: ThemeComponents['CodeBlock'] = {
  // @ts-expect-error -- 'bogusSlot' is not a CodeBlock slot
  styleOverrides: { bogusSlot: { color: 'red' } },
}

// `theme.syntax` is typed by the package.
export const syntax: Theme['syntax'] = {
  base: 'a',
  keyword: 'b',
  string: 'c',
  number: 'd',
  title: 'e',
  constant: 'f',
  type: 'g',
  comment: 'h',
  tag: 'i',
  font: 'j',
}

// ...and reaches the base theme and what `createTheme` builds: the package adds it to the core's shape.
export const baseKeyword: string | undefined = baseTheme.syntax?.keyword
export const builtKeyword: string = createTheme(darkTheme, { syntax }).syntax.keyword
