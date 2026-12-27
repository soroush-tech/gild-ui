// The three markdown packages in one program, from their built declarations - as a shared web and phone
// app has two of them. `theme.syntax` and `ThemeSyntax` are one declaration, the core's
// (`@gild-ui/core/syntax`): no package declares a copy, so their versions cannot disagree on it ("Subsequent
// property declarations must have the same type" in an app). A key the program adds to the core's
// interface reaches the `ThemeSyntax` each package exports and `theme.syntax`; a copy of the interface in
// one of them would not have it.
//
// `skipLibCheck` is on in this program alone: the globals of `react-native` and those of the DOM clash in
// any program that has both, as a shared web and phone app does. It would hide the error a differing copy
// raises in a declaration file, so the key added below is what tells a copy apart.
import type { ThemeSyntax as WebThemeSyntax } from '@gild-ui/react-markdown/CodeBlock'
import type { ThemeSyntax as NativeThemeSyntax } from '@gild-ui/react-native-markdown/CodeBlock'
import type { ThemeSyntax as VueThemeSyntax } from '@gild-ui/vue-markdown/CodeBlock'
import { syntaxDark } from '@gild-ui/react-native-markdown/CodeBlock'
import { syntaxLight } from '@gild-ui/vue-markdown/CodeBlock'
import { baseTheme, createTheme, darkTheme, type Theme } from '@gild-ui/core/theme'

declare module '@gild-ui/core/syntax' {
  interface ThemeSyntax {
    lineNumber?: string
  }
}

export const lineNumbers: [
  WebThemeSyntax['lineNumber'],
  NativeThemeSyntax['lineNumber'],
  VueThemeSyntax['lineNumber'],
  NonNullable<Theme['syntax']>['lineNumber'],
] = ['#808080', '#808080', '#808080', '#808080']

// The presets of one package type the theme every package reads.
export const keyword: string | undefined = baseTheme.syntax?.keyword
export const dark: string = createTheme(darkTheme, { syntax: syntaxDark }).syntax.keyword
export const light: WebThemeSyntax = syntaxLight
