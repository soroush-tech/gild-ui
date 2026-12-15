import { entryCases, exportList, loadEntries, type Names } from '../../contract/src/entryTests'

const own = exportList('vue-markdown')
// The module of each entry: `src/index.ts` and `src/<Name>/index.ts`.
const modules = await loadEntries(own, (file) => import(file))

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

it.each(
  entryCases({
    modules,
    own,
    web: exportList('react-markdown'),
    added,
    left,
    leftOut: 'those that are not in this release',
  })
)('%s %s', (_entry, _title, check) => check())
