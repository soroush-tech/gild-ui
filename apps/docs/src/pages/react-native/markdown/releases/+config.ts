import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native-markdown'),
  title: 'Markdown for React Native releases',
  description: 'What each release of @gild-ui/react-native-markdown changed.',
} satisfies Config
