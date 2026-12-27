// Writes what the component folders say about `theme.components`, from their `<Name>.types.ts`
// files in `@gild-ui/react-core` (each exports `<Name>ThemeConfig`, built from `ComponentConfig<OwnerState, Slot>`):
//
// - ../shared/src/theme/platformComponents.ts: `PlatformThemeComponents`, one optional key per
//   component whose `<Name>ThemeConfig` is the same on every platform (`props/<Name>` of
//   `@gild-ui/shared`), which the `ThemeComponents` of each platform package extends;
// - ../react-core/src/theme/components.ts: the plain `ThemeComponents` interface: that one, and a key for each
//   component whose config is this platform's own (generic in the platform's node);
// - ../core/src/catalog/themeComponents.ts: each component's slot names and owner-state fields, the
//   data the catalog carries and the development validator reads.
//
// The component folders are the one source; nothing in a component declares into another module.
//
//   node scripts/gen-theme-components.mjs [--check]
//
// `--check` writes nothing and fails when a file is not what the folders say (the commit hook and
// CI run it).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
// The props of the components, and so their `<Name>.types.ts`, live in `@gild-ui/react-core`.
const src = join(root, '..', 'react-core', 'src')
const sharedSrc = join(root, '..', 'shared', 'src')
const target = join(src, 'theme', 'components.ts')
const sharedTarget = join(sharedSrc, 'theme', 'platformComponents.ts')
const dataTarget = join(root, '..', 'core', 'src', 'catalog', 'themeComponents.ts')
const slotsTarget = join(root, 'type-tests', 'slots.ts')

const typesFiles = (folder) =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return typesFiles(join(folder, entry.name))
    return entry.name.endsWith('.types.ts') ? [join(folder, entry.name)] : []
  })

/** The text between the braces that follow `start`, nested braces included. */
const block = (text, start) => {
  const open = text.indexOf('{', start)
  let depth = 0
  for (let at = open; at < text.length; at++) {
    if (text[at] === '{') depth++
    if (text[at] === '}' && --depth === 0) return text.slice(open + 1, at)
  }
  return ''
}

const braceDepth = { '{': 1, '}': -1 }

/** The names of the fields at the top level of an interface body. */
const fieldsOf = (body) => {
  const names = []
  let depth = 0
  for (const line of body.split('\n')) {
    const field = depth === 0 && /^\s*(?:readonly\s+)?(\w+)\??:/.exec(line)
    if (field) names.push(field[1])
    for (const char of line) depth += braceDepth[char] ?? 0
  }
  return names
}

/** The string literals of the union `type <name> = 'a' | 'b'`. */
const literalsOf = (text, name) => {
  const start = text.search(new RegExp(String.raw`type ${name}\s*=`))
  const end = text.indexOf('\n\n', start)
  return [...text.slice(start, end < 0 ? undefined : end).matchAll(/'([^']+)'/g)].map((m) => m[1])
}

/**
 * The text a component's types are read from: its `<Name>.types.ts`, and the `props/<Name>` module of
 * `@gild-ui/shared` it takes its own props, owner state and slots from, when it has one.
 */
const typesText = (file) => {
  const own = readFileSync(file, 'utf8')
  const shared = [...own.matchAll(/from '@gild-ui\/shared\/(props\/\w+)'/g)].map(([, path]) =>
    readFileSync(join(sharedSrc, `${path}.ts`), 'utf8')
  )
  return [own, ...new Set(shared)].join('\n')
}

const components = typesFiles(src)
  .map((file) => {
    const text = typesText(file)
    const config =
      // A config generic in the platform's node (`<Node = unknown>`, `ComponentConfig<Owner<Node>, ...>`) too.
      /export type (\w+)ThemeConfig(?:<[^>]*>)?\s*=\s*ComponentConfig<\s*(\w+)(?:<\w+>)?(?:,\s*(\w+))?[\s,]*>/.exec(
        text
      )
    if (!config) return null
    const [, key, owner, slot] = config
    // The first declaration of the owner state with a body of its own: a component's alias of the
    // shared one (`type BreadcrumbsOwnerState = SharedOwnerState<ReactNode>`) has none.
    const declaration = new RegExp(
      String.raw`(?:interface ${owner}\b[^{]*|type ${owner}\b[^=]*=\s*)\{`
    ).exec(text)
    const fields = declaration ? fieldsOf(block(text, declaration.index)) : []
    return {
      file,
      key,
      // An owner state that lists no fields (`Record<string, unknown>`, or one derived from another) is open.
      ownerState: fields.length ? fields : undefined,
      slots: slot ? literalsOf(text, slot) : ['root'],
    }
  })
  .filter(Boolean)
  .sort((a, b) => (a.key < b.key ? -1 : 1))

/**
 * Whether a component's `<Name>ThemeConfig` is written once for every platform: `props/<Name>` of
 * `@gild-ui/shared` declares it, generic in no platform's node.
 */
const isShared = ({ key }) => {
  try {
    const text = readFileSync(join(sharedSrc, 'props', `${key}.ts`), 'utf8')
    return new RegExp(String.raw`export type ${key}ThemeConfig\s*=`).test(text)
  } catch {
    return false
  }
}
const shared = components.filter((component) => isShared(component))
const own = components.filter((component) => !isShared(component))

const quote = (name) => `'${name}'`
const keysOf = (list) => list.map(({ key }) => `  ${key}?: ${key}ThemeConfig`).join('\n')
const list = (names) => `[${names.map(quote).join(', ')}]`

/** The text of react-core's src/theme/components.ts, from the component folders. */
export const generate = () => {
  const imports = own.map(({ file, key }) => {
    const path = relative(dirname(target), file).split(sep).join('/').replace(/\.ts$/, '')
    return `import type { ${key}ThemeConfig } from '${path}'`
  })
  return `// Generated by \`pnpm gen:theme-components\` from the \`*.types.ts\` files of the components. Do not edit.
import type { PlatformThemeComponents } from '@gild-ui/shared/theme/platformComponents'
${imports.join('\n')}

/**
 * Per-component theme customization, keyed by component name: each key takes the component's
 * \`<Name>ThemeConfig\` - its owner state, its slots, its default props and variants. An app checks
 * its looks against it with \`satisfies ThemeComponents\`.
 */
export interface ThemeComponents extends PlatformThemeComponents {
${keysOf(own)}
}
`
}

/** The text of shared's src/theme/platformComponents.ts: the keys every platform has alike. */
export const generateShared =
  () => `// Generated by \`pnpm gen:theme-components\` from the \`*.types.ts\` files of the React components. Do not edit.
${shared.map(({ key }) => `import type { ${key}ThemeConfig } from '../props/${key}'`).join('\n')}

/**
 * The keys of \`theme.components\` every platform package has alike, each the component's
 * \`<Name>ThemeConfig\`, written once here. The \`ThemeComponents\` of each package extends it, with the
 * keys whose config is its own (generic in the platform's node).
 */
export interface PlatformThemeComponents {
${keysOf(shared)}
}
`

/** The text of core's src/catalog/themeComponents.ts: the slots and owner-state fields of each component. */
export const generateData =
  () => `// Generated by \`pnpm gen:theme-components\` from the \`*.types.ts\` files of the React components. Do not edit.

/**
 * What a component's \`theme.components\` entry may name: its slots, and the fields of its owner state
 * (its props, as resolved) - left out when the component's owner state is open.
 */
export const themeComponents: Record<string, { slots: string[]; ownerState?: string[] }> = {
${components
  .map(({ key, slots, ownerState }) => {
    const fields = ownerState ? `, ownerState: ${list(ownerState)}` : ''
    return `  ${key}: { slots: ${list(slots)}${fields} },`
  })
  .join('\n')}
}
`

/**
 * Whether a component whose only slot is `root` declares a `slotProps` prop in its own folder. One
 * that does not takes `style`, `className`, `data-*` and `aria-*` on its root directly.
 */
const declaresSlotProps = (file, key) =>
  [`${key}.tsx`, `${key}.types.ts`].some((name) => {
    try {
      return /\bslotProps\?:/.test(readFileSync(join(dirname(file), name), 'utf8'))
    } catch {
      return false
    }
  })

/** The slots a component's `slotProps` must be keyed by: its slots, or none when `root` is its only one and it declares no `slotProps`. */
const slotPropsKeys = ({ file, key, slots }) =>
  slots.join() === 'root' && !declaresSlotProps(file, key) ? 'never' : slots.map(quote).join(' | ')

/** The text of type-tests/slots.ts: each component's `slotProps` keys held equal to the slots the catalog lists. */
export const generateSlotsTest = () => {
  const byEntry = new Map()
  for (const { file, key } of components) {
    const entry = relative(src, file).split(sep)[0]
    byEntry.set(entry, [...(byEntry.get(entry) ?? []), `${key}Props`])
  }
  const imports = [...byEntry]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(
      ([entry, names]) =>
        `import type { ${names.sort().join(', ')} } from '@gild-ui/react/${entry}'`
    )
  const rows = components.map(
    (component) => `  Same<SlotKeys<${component.key}Props>, ${slotPropsKeys(component)}>,`
  )
  return `// Generated by \`pnpm gen:theme-components\` from the \`*.types.ts\` files of the components. Do not edit.
// Each component's \`slotProps\` is keyed by exactly the slots its \`<Name>Slot\` type declares, the list the
// catalog gives it: a prop that names another set, or none, fails here. A component whose only slot is
// \`root\` and that declares no \`slotProps\` must take none (\`never\`): its root takes \`style\` and
// \`className\` itself. Runs via \`pnpm test:types\`.
${imports.join('\n')}

type SlotKeys<Props> = Props extends { slotProps?: infer Slots } ? keyof NonNullable<Slots> : never
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false

export const slots: [
${rows.join('\n')}
] = [${components.map(() => 'true').join(', ')}]
`
}

const files = [
  [sharedTarget, generateShared],
  [target, generate],
  [dataTarget, generateData],
  [slotsTarget, generateSlotsTest],
]

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check')
  for (const [path, make] of files) {
    if (!check) writeFileSync(path, make())
    else if (readFileSync(path, 'utf8') !== make()) {
      console.error(
        `${relative(process.cwd(), path)} is out of date: run \`pnpm gen:theme-components\`.`
      )
      process.exit(1)
    }
  }
}
