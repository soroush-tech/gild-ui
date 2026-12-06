// `baseTheme` (THM-013): in 2.x a complete dark theme, in 0.1.0 the structure of every theme with
// no color, and `darkTheme` is what it was. Where an app uses it as a theme - given to a provider or
// to `configure`, its colors read, or `createTheme(baseTheme, ...)` that does not set every color
// group - it reads `darkTheme`, so the app looks the same; `createTheme(baseTheme, { ... })` that
// sets every color group keeps `baseTheme`.
import type { CallExpression, File, Node, ObjectExpression } from '@babel/types'
import type { ImportEditor } from './imports'
import { findReferences, type Names } from './names'
import { nameOfKey, type Edit } from './source'

const THEME = '@gild-ui/core/theme'

/**
 * The color groups of a 0.1.0 theme and the keys each must have, which `createTheme(baseTheme, ...)`
 * asks for (`ThemeColors` of the core): a group with no keys is a value of its own.
 */
const COLOR_GROUPS: Record<string, readonly string[]> = {
  colorScheme: [],
  palette: ['default', 'primary', 'secondary', 'success', 'error', 'info', 'warning'],
  background: [
    'backdrop',
    'appBar',
    'glass',
    'modal',
    'default',
    'primary',
    'paper',
    'terminal',
    'grid',
    'transparent',
    'scrollbar',
    'scrollbarTrack',
  ],
  text: [
    'inherit',
    'initial',
    'primary',
    'secondary',
    'disabled',
    'error',
    'success',
    'info',
    'warning',
  ],
  border: ['primary'],
  skeleton: ['highlight'],
  switch: ['thumb'],
  shadow: ['color', 'opacity'],
  shadows: [],
  logoFilter: [],
  portraitBlend: [],
}

/** The keys of a palette entry. */
const ENTRY = ['main', 'light', 'dark', 'contrastText']

/** The values an object literal sets by name, or `undefined` when a spread, a method or a computed key hides one. */
function keysOf(object: ObjectExpression): Map<string, Node> | undefined {
  const keys = new Map<string, Node>()
  for (const property of object.properties) {
    if (property.type !== 'ObjectProperty' || property.computed) return undefined
    const name = nameOfKey(property.key)
    if (name === undefined) return undefined
    keys.set(name, property.value)
  }
  return keys
}

/** Whether `value` has every key of `required`: a value that is not an object literal is taken as whole. */
function hasKeys(value: Node, required: readonly string[], entry?: readonly string[]): boolean {
  if (required.length === 0 || value.type !== 'ObjectExpression') return true
  const keys = keysOf(value)
  if (!keys) return false
  return required.every((key) => {
    const child = keys.get(key)
    return child !== undefined && (!entry || hasKeys(child, entry))
  })
}

/** Whether the overrides of a `createTheme` call set every color group, each in full. */
function setsEveryColor(overrides: Node | undefined): boolean {
  if (overrides?.type !== 'ObjectExpression') return false
  const keys = keysOf(overrides)
  if (!keys) return false
  return Object.entries(COLOR_GROUPS).every(([group, required]) => {
    const value = keys.get(group)
    return value !== undefined && hasKeys(value, required, group === 'palette' ? ENTRY : undefined)
  })
}

export class BaseThemeMigrator {
  /** The edits of the references; empty when the import alone is changed. */
  readonly edits: Edit[] = []
  private readonly local: string | undefined
  private readonly moved: Edit[] = []
  /** The reads of `baseTheme` a full theme builds on, which keep it. */
  private readonly kept: Node[] = []
  private readonly dark: string = 'darkTheme'

  constructor(
    text: string,
    ast: File,
    private readonly imports: ImportEditor,
    names: Names
  ) {
    this.local = [...imports.locals].find(
      ([, name]) => name.imported === 'baseTheme' && name.to === THEME
    )?.[0]
    if (!this.local) return
    this.dark = names.isFree('darkTheme') ? names.claim('darkTheme') : names.claim('darkBaseTheme')
    const builders = new Set(
      [...imports.locals]
        .filter(([, name]) => name.imported === 'createTheme' && name.to === THEME)
        .map(([local]) => local)
    )
    for (const { node, ancestors } of findReferences(ast, this.local)) {
      const parent = ancestors.at(-1)!
      // `export { baseTheme } from '...'` names another module's export; `export { a as b }` is
      // read once, by its local name.
      const isReexport = ancestors.some(
        (node) => node.type === 'ExportNamedDeclaration' && node.source
      )
      if (isReexport || (parent.type === 'ExportSpecifier' && parent.local !== node)) continue
      const call = parent as CallExpression
      const isFullTheme =
        parent.type === 'CallExpression' &&
        call.callee.type === 'Identifier' &&
        builders.has(call.callee.name) &&
        call.arguments[0] === node &&
        setsEveryColor(call.arguments[1])
      if (isFullTheme) {
        this.kept.push(node)
        continue
      }
      this.moved.push(this.renamed(text, node, parent))
    }
  }

  /** The edit that reads the dark theme at a reference: a shorthand property and a local export keep the name they give. */
  private renamed(text: string, node: Node, parent: Node): Edit {
    const read = (part: Node) => text.slice(part.start!, part.end!)
    if (parent.type === 'ObjectProperty' && parent.shorthand) {
      return { start: parent.start!, end: parent.end!, text: `${read(node)}: ${this.dark}` }
    }
    if (parent.type === 'ExportSpecifier') {
      return {
        start: parent.start!,
        end: parent.end!,
        text: `${this.dark} as ${read(parent.exported)}`,
      }
    }
    return { start: node.start!, end: node.end!, text: this.dark }
  }

  /**
   * Settles the edits once the other edits of the file are known. A reference inside a range
   * another edit moves (the value of a `slotProps.list.onKeyDown`) cannot be edited: then the import brings
   * `darkTheme` in under the old local name, which every use reads, a theme built from every
   * color included (it is the same theme on `darkTheme`).
   */
  settle(others: readonly Edit[]): void {
    if (!this.local || this.moved.length === 0) return
    const overlaps = this.moved.some((edit) =>
      others.some((other) => other.start < edit.end && edit.start < other.end)
    )
    if (overlaps) {
      this.imports.respecify(this.local, `darkTheme as ${this.local}`, this.local)
      return
    }
    this.edits.push(...this.moved)
    if (this.kept.length > 0) this.imports.addImport(THEME, this.specifier())
    else this.imports.respecify(this.local, this.specifier(), this.dark)
  }

  private specifier(): string {
    return this.dark === 'darkTheme' ? 'darkTheme' : `darkTheme as ${this.dark}`
  }
}
