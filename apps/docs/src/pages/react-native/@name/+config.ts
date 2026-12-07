import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native'),
  title: 'React Native component',
  description: 'Usage of a @gild-ui/react-native component.',
} satisfies Config
