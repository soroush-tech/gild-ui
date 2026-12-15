import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native'),
  title: 'Gild UI for React Native releases',
  description: 'What each release of @gild-ui/react-native changed.',
} satisfies Config
