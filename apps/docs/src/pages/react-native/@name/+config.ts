import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native'),
  title: 'React Native component',
  description: 'Usage of a @gild-ui/react-native component.',
} satisfies Config
