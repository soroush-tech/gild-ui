import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native-markdown'),
  title: 'Markdown for React Native',
  description:
    'Overview of @gild-ui/react-native-markdown: the Preview and CodeBlock of the markdown package, as native views and texts.',
} satisfies Config
