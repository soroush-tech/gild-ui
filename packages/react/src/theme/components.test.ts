// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
// @ts-expect-error -- a plain script of the package, with no declarations
import { generate, generateData, generateShared } from '#root/scripts/gen-theme-components.mjs'

// `ThemeComponents` is generated from the component folders. Every root a component styles with a
// `name` must be one of its keys, and every `slot` it names must be in that key's `Slot` union. The
// props, the map and some components are `@gild-ui/react-core`'s.
const src = join(process.cwd(), 'src')
const coreSrc = join(process.cwd(), '..', 'react-core', 'src')

const files = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(join(folder, entry.name))
      : /\.tsx?$/.test(entry.name)
        ? [join(folder, entry.name)]
        : []
  )

const all = [...files(src), ...files(coreSrc)]

/** The own props, owner states and slots some components take from `@gild-ui/shared`. */
const sharedProps = files(join(process.cwd(), '..', 'shared', 'src', 'props'))

/** Per key, the slots of its `<Key>Slot` union, from the `*.types.ts` files and the shared props. */
const slotsOf = new Map<string, Set<string>>()
for (const file of [...all.filter((name) => name.endsWith('.types.ts')), ...sharedProps]) {
  for (const [, key, union] of readFileSync(file, 'utf8').matchAll(
    /export type (\w+)Slot =([^;]*?)\r?\n\r?\n/g
  )) {
    slotsOf.set(key, new Set([...union.matchAll(/'(\w+)'/g)].map(([, slot]) => slot)))
  }
}

const STYLED = /styled\(\s*[^,]+,\s*\{\s*name:\s*'(\w+)'(?:,\s*slot:\s*'(\w+)')?/g
// The options a component's styled elements take from `@gild-ui/shared` (`elements/<Name>`).
const ELEMENT = /\{\s*name:\s*'(\w+)'(?:,\s*slot:\s*'(\w+)')?/g
const sharedElements = files(join(process.cwd(), '..', 'shared', 'src', 'elements')).filter(
  (file) => !file.endsWith('.test.ts')
)
const rootsOf = (fileList: string[], pattern: RegExp, from: string) =>
  fileList.flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(pattern)].map(([, name, slot]) => ({
      file: file.startsWith(from) ? file.slice(from.length + 1) : file,
      name,
      slot: slot ?? 'root',
    }))
  )
const roots = [
  ...rootsOf(
    all.filter((file) => !/\.(test|spec|stories)\./.test(file)),
    STYLED,
    src
  ),
  ...rootsOf(sharedElements, ELEMENT, join(process.cwd(), '..', 'shared', 'src')),
]

describe('ThemeComponents', () => {
  it('is the file the component folders generate', () => {
    expect(readFileSync(join(coreSrc, 'theme', 'components.ts'), 'utf8')).toBe(generate())
    expect(
      readFileSync(
        join(process.cwd(), '..', 'shared', 'src', 'theme', 'platformComponents.ts'),
        'utf8'
      )
    ).toBe(generateShared())
  })

  it('lists a component for every name a styled root takes', () => {
    expect(roots.length).toBeGreaterThan(100)
    for (const { file, name } of roots) {
      expect(slotsOf.has(name), `${file}: no ${name}ThemeConfig in a *.types.ts file`).toBe(true)
    }
  })

  it("names only slots its component's Slot type has", () => {
    for (const { file, name, slot } of roots) {
      expect(slotsOf.get(name), `${file}: ${name} has no slot '${slot}'`).toContain(slot)
    }
  })

  it('reads the owner state that a component aliases from @gild-ui/shared, not the props after it', () => {
    // `Breadcrumbs.types.ts` has `type BreadcrumbsOwnerState = SharedOwnerState<ReactNode>`: the fields
    // are those of the shared interface.
    expect(generateData()).toContain(
      "Breadcrumbs: { slots: ['root', 'list', 'item', 'separator', 'collapsed', 'collapsedIcon'], ownerState: ['separator', 'maxItems', 'itemsBeforeCollapse', 'itemsAfterCollapse', 'expandLabel', 'color'] },"
    )
  })
})
