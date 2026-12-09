import { entryCases, exportList, loadEntries } from './entryTests'

describe('exportList', () => {
  it('reads the entries of an export list by subpath', () => {
    const entries = exportList('vue-markdown')
    expect(Object.keys(entries)).toContain('./Preview')
    expect(entries['./Preview'].values).toContain('Preview')
  })
})

describe('loadEntries', () => {
  it('loads the root entry from src/index.ts and another from its folder', async () => {
    const own = { '.': { values: [], types: [] }, './Button': { values: [], types: [] } }
    const files: string[] = []
    const modules = await loadEntries(own, async (file) => {
      files.push(file)
      return { file }
    })
    expect(files).toEqual(['./index.ts', './Button/index.ts'])
    expect(modules).toEqual({
      '.': { file: './index.ts' },
      './Button': { file: './Button/index.ts' },
    })
  })
})

// A package of two entries held to its web twin: the root adds a type and leaves a value out.
it.each(
  entryCases({
    modules: { '.': { Button: 1, useTheme: 2 }, './Button': { Button: 1 } },
    own: {
      '.': { values: ['Button', 'useTheme'], types: ['ButtonProps', 'ButtonSlots'] },
      './Button': { values: ['Button'], types: ['ButtonProps'] },
    },
    web: {
      '.': { values: ['Button', 'useTheme', 'withTheme'], types: ['ButtonProps'] },
      './Button': { values: ['Button'], types: ['ButtonProps'] },
    },
    added: { '.': { values: [], types: ['ButtonSlots'] } },
    left: { '.': { values: ['withTheme'], types: [] } },
    leftOut: 'those left for a later round',
  })
)('%s %s', (_entry, _title, check) => check())
