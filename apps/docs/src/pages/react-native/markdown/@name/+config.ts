import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native-markdown'),
  title: 'React Native markdown component',
  description: 'Usage of a @gild-ui/react-native-markdown component.',
} satisfies Config
