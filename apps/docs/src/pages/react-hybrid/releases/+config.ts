import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-hybrid'),
  title: 'Gild UI for React Hybrid releases',
  description: 'What each release of @gild-ui/react-hybrid changed.',
} satisfies Config
