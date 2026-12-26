import { searchEntriesFor, type SearchEntry, type SectionNav } from '#src/common/nav'

// The pages a reader most often wants first, by section - the ones the search offers before a
// word is typed. Each is named by its label, as the sidebar lists it.
const IMPORTANT: Record<SectionNav['pkg'], string[]> = {
  react: [
    'Installation',
    'Usage',
    'All components',
    'Theme',
    'How to customize',
    'Button',
    'TextInput',
    'Autocomplete',
    'Tabs',
    'Menu',
  ],
  markdown: ['Overview', 'Preview', 'Editor', 'LiveEdit', 'CodeBlock'],
  vue: ['Overview', 'Button', 'TextInput', 'Modal', 'Releases'],
  'vue-markdown': ['Overview', 'Preview', 'CodeBlock', 'Releases'],
  'react-native': ['Overview', 'Button', 'TextInput', 'Modal', 'Releases'],
  'react-native-markdown': ['Overview', 'Preview', 'CodeBlock', 'Releases'],
  'react-hybrid': ['Overview', 'Button', 'TextInput', 'ThemeProvider', 'Releases'],
  cli: ['Overview', 'Releases'],
  mcp: ['Overview', 'Releases'],
}

/** The most important pages of a section, in the order its readers want them. */
export const importantLinksFor = (section: SectionNav): SearchEntry[] => {
  const entries = searchEntriesFor(section).filter((entry) => entry.group !== 'Specs')
  return IMPORTANT[section.pkg].flatMap((label) => {
    const entry = entries.find((candidate) => candidate.label === label)
    return entry ? [entry] : []
  })
}
