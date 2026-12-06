import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { packageDir } from '@gild-ui/docs-content/node'
import type { TokenScale } from '../types'

type Leaf = string | number
type ThemeNode = Leaf | ThemeNode[] | { [key: string]: ThemeNode }

// Scales that describe the theme's identity rather than a token contract, `$modes` (how the
// engine writes the tokens: data about them, no token), and the parts an app's themes fill
// (`components`, `defaults`), which the shipped themes hold empty or nearly so.
const SKIP = new Set(['name', 'colorScheme', '$modes', 'components', 'defaults'])

const isLeaf = (node: ThemeNode): node is Leaf =>
  typeof node === 'string' || typeof node === 'number'

/** Flattens a nested scale into dotted leaf paths, in declaration order. */
export const flatten = (node: ThemeNode, prefix = ''): TokenScale['tokens'] => {
  if (isLeaf(node)) return [{ path: prefix, value: node }]
  return Object.entries(node).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key)
  )
}

/** The live `darkTheme`, loaded by path from the core, which owns it: the theme every default renders with. */
const loadTheme = async (): Promise<Record<string, ThemeNode>> => {
  const themePath = join(packageDir('react'), '..', 'core', 'src', 'theme', 'darkTheme.ts')
  const { darkTheme } = (await import(pathToFileURL(themePath).href)) as {
    darkTheme: Record<string, ThemeNode>
  }
  return darkTheme
}

/**
 * The token contract, serialized from the live `darkTheme` object - `baseTheme`, the structure,
 * with every color - rather than a hand-kept copy: a scale added to the theme shows up here with no
 * extra step. Loaded by path from the core, so generating content pulls in the theme alone, not the
 * component library.
 */
export const buildTokens = async (): Promise<TokenScale[]> =>
  Object.entries(await loadTheme())
    .filter(([name]) => !SKIP.has(name))
    .map(([name, scale]) => ({ name, tokens: flatten(scale) }))

/** Every top-level key of the theme, so a test can assert nothing was dropped. */
export const themeScaleNames = async (): Promise<string[]> => Object.keys(await loadTheme())
