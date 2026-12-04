import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as root from '.'
import * as CodeBlock from './CodeBlock'
import * as Preview from './Preview'

interface Names {
  values: string[]
  types: string[]
}
const read = (file: string): { entries: Record<string, Names> } =>
  JSON.parse(readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8'))
const web = read('../../contract/exports/react-markdown.json').entries
const vue = read('../../contract/exports/vue-markdown.json').entries

const entries = { '.': root, './CodeBlock': CodeBlock, './Preview': Preview }

// What an entry of this package has and `@gild-ui/react-markdown` does not: the Vue form of what is
// React's (the slots of a component), the slot a theme styles, which only the web's root entry has, and
// the types of the elements `@gild-ui/vue` has no component for yet.
const added: Record<string, Names> = {
  '.': {
    values: [],
    types: ['CodeBlockSlots', 'ImageProps', 'LinkProps', 'PreviewSlots', 'TableCellProps'],
  },
  './CodeBlock': { values: [], types: ['CodeBlockSlot', 'CodeBlockSlots'] },
  './Preview': { values: [], types: ['ImageProps', 'LinkProps', 'PreviewSlots', 'TableCellProps'] },
}

// What an entry of `@gild-ui/react-markdown` has and this one leaves out: the editor, the live editing,
// the toolbar, the diagrams and the context they share are not in this release.
const left: Record<string, Names> = {
  '.': {
    values: [
      'Control',
      'Editor',
      'LiveEdit',
      'MarkdownContext',
      'Mermaid',
      'TablePicker',
      'Toolbar',
      'useMarkdownContext',
    ],
    types: [
      'ControlProps',
      'DiagramProps',
      'EditorProps',
      'LiveEditProps',
      'MarkdownContextValue',
      'MarkdownLiveEditSlot',
      'MarkdownSelection',
      'MarkdownToolbarSlot',
      'MermaidProps',
      'MermaidThemeVariables',
      'TablePickerProps',
      'ToolbarProps',
    ],
  },
}

const none: Names = { values: [], types: [] }
const without = (names: string[], removed: string[]) =>
  names.filter((name) => !removed.includes(name))

describe.each(Object.entries(entries))('%s', (entry, module) => {
  const own = vue[entry]
  const wanted = web[entry]
  const extra = added[entry] ?? none
  const absent = left[entry] ?? none

  it('exports the values of the contract, and no other', () => {
    expect(Object.keys(module).sort()).toEqual(own.values.toSorted())
  })

  it('has no name that the web entry lacks, but its own forms', () => {
    expect(without(own.values, [...extra.values, ...wanted.values])).toEqual([])
    expect(without(own.types, [...extra.types, ...wanted.types])).toEqual([])
  })

  it('has every name of the web entry, but those that are not in this release', () => {
    expect(without(wanted.values, [...absent.values, ...own.values])).toEqual([])
    expect(without(wanted.types, [...absent.types, ...own.types])).toEqual([])
  })
})
