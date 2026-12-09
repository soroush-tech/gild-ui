import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-hybrid'),
  title: 'React Hybrid component',
  description: 'Usage of a @gild-ui/react-hybrid component.',
} satisfies Config
