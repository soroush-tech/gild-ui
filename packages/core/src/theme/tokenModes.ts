/**
 * How the styling engine writes the tokens of the theme that are not CSS variables: real values,
 * for the keys below, which hold names, steps of another scale, numbers used in JavaScript, or
 * (`text.inherit`) a CSS-wide keyword that as a variable would take the value of the same variable
 * on the parent, which is nothing. It is the engine's `modes` option, which names only keys of the
 * base theme; `components` and `defaults`, which an app's theme adds, are real values too and are
 * the engine's `rawKeys`.
 */
export const tokenModes = {
  breakpoints: 'raw',
  transitions: 'raw',
  sizes: 'raw',
  typography: 'raw',
  layout: 'raw',
  'text.inherit': 'raw',
} as const
