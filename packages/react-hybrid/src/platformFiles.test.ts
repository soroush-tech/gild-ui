import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// A `.native` file is a twin of a web file of the same name, and lives in `src/base` or `src/engine`
// only: every other source has no platform. The one component that is a pair is `NativeSelect` (a web
// `<select>`, a phone's `Select`). The twins export the same names (their types are held
// equal by the two type checks of the package).
// This module's own URL, given to `new URL` as a name: the bundler of the tests rewrites
// `new URL(path, import.meta.url)` into the URL of an asset it serves.
const here = import.meta.url
const src = fileURLToPath(new URL('.', here))
const files = (readdirSync(src, { recursive: true }) as string[]).map((path) =>
  path.replaceAll('\\', '/')
)
const natives = files.filter((path) => /\.native\.tsx?$/.test(path))
const twinOf = (path: string) => path.replace(/\.native(\.tsx?)$/, '$1')

/** The names a module exports: its declarations and its lists. */
const exportsOf = (path: string) => {
  const text = readFileSync(`${src}/${path}`, 'utf8')
  const declared = [...text.matchAll(/^export (?:const|function|let|class) (\w+)/gm)].map(
    ([, name]) => name
  )
  const listed = [...text.matchAll(/^export \{([^}]+)\}/gm)].flatMap(([, list]) =>
    list.split(',').map(
      (name) =>
        name
          .trim()
          .split(/\s+as\s+/)
          .at(-1) ?? ''
    )
  )
  return [...declared, ...listed].filter(Boolean).toSorted()
}

describe('the platform files', () => {
  it('are in src/base and src/engine only, and NativeSelect', () => {
    expect(natives.filter((path) => !/^(?:base|engine|NativeSelect)\//.test(path))).toEqual([])
  })

  it.each(natives)('%s has a web twin that exports the same names', (path) => {
    expect(existsSync(`${src}/${twinOf(path)}`)).toBe(true)
    expect(exportsOf(path)).toEqual(exportsOf(twinOf(path)))
  })
})
