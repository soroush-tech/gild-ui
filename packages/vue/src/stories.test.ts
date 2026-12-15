import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { isVNode } from 'vue'

// Storybook serialises a story's args for its controls and its URL, and a vnode, once drawn, refers
// back to itself: one in the args stops the story with "Converting circular structure to JSON". So
// the args hold data, and a story's render draws the nodes from it.
const files = readdirSync(import.meta.dirname, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.stories.ts'))
const stories: [string, Record<string, { args?: unknown } | undefined>][] = await Promise.all(
  files.map(async (file) => [file, await import(`./${file}`)])
)

/** The paths in `value` that hold a vnode. */
const vnodePaths = (value: unknown, path: string): string[] => {
  if (isVNode(value)) return [path]
  if (Array.isArray(value))
    return value.flatMap((item, index) => vnodePaths(item, `${path}[${index}]`))
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => vnodePaths(item, `${path}.${key}`))
  }
  return []
}

describe("the stories' args", () => {
  it.each(stories)('%s holds no vnode', (_file, module) => {
    const found = Object.entries(module).flatMap(([name, story]) =>
      vnodePaths(story?.args, `${name}.args`)
    )
    expect(found).toEqual([])
  })
})
