// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// An app's bundler decides from the first line of each built file whether it is client code: a
// Next.js server component can import an entry only when what holds a hook, an effect or a context
// starts with `'use client'`. This reads the build:
//
// - a client entry starts with the directive, a server-capable entry does not;
// - no file that uses a client-only API lacks the directive;
// - the syntax presets an app's theme merges stay data on the server: no client file holds them.
const dist = join(process.cwd(), 'dist')
const directive = '"use client";'

// The root re-exports every entry, and `CodeBlock` re-exports its client component next to the
// syntax presets: both reach a server component with the components as references.
const serverEntries = ['index', 'CodeBlock']
const { publishConfig } = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
  publishConfig: { exports: Record<string, unknown> }
}
const entries = Object.keys(publishConfig.exports).map((subpath) =>
  subpath === '.' ? 'index' : subpath.slice(2)
)
const clientEntries = entries.filter((entry) => !serverEntries.includes(entry))

// What only a client component can use: React's state, effects, refs and context, a portal, and the
// hooks of `@gild-ui/hooks`.
const clientApi = new RegExp(
  String.raw`\b(?:useState|useEffect|useLayoutEffect|useInsertionEffect|useRef|useReducer|useContext|useMemo|useCallback|useId|useSyncExternalStore|useImperativeHandle|useTransition|useDeferredValue|createContext|createPortal)\b|@gild-ui/hooks/`
)
const withoutComments = (code: string) =>
  code.replaceAll(/\/\*[\s\S]*?\*\//g, '').replaceAll(/^\s*\/\/.*$/gm, '')

describe.each(['.mjs', '.cjs'] as const)('the %s build', (extension) => {
  const files = readdirSync(dist).filter((file) => file.endsWith(extension))
  const code = new Map(files.map((file) => [file, readFileSync(join(dist, file), 'utf8')]))
  const isClient = (file: string) => code.get(file)!.startsWith(directive)

  it.each(clientEntries)('starts the client entry %s with the directive', (entry) => {
    expect(isClient(entry + extension)).toBe(true)
  })

  it.each(serverEntries)(
    'does not start the server-capable entry %s with the directive',
    (entry) => {
      expect(isClient(entry + extension)).toBe(false)
    }
  )

  it('has the directive on every file that uses a client-only API', () => {
    const lacking = files.filter(
      (file) => clientApi.test(withoutComments(code.get(file)!)) && !isClient(file)
    )
    expect(lacking).toEqual([])
  })

  it('keeps the syntax presets out of every client file', () => {
    // The presets are `@gild-ui/shared`'s, imported by name: a client file neither holds nor imports them.
    const presets = /\bconst syntaxDark\b|@gild-ui\/shared\/markdown\/codeBlockData/
    const holding = files.filter((file) => presets.test(code.get(file)!))
    expect(holding).not.toEqual([])
    expect(holding.filter(isClient)).toEqual([])
  })
})
