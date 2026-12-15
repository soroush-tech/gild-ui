import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native'),
  title: 'React Native component',
  description: 'Usage of a member of a family of @gild-ui/react-native.',
} satisfies Config
