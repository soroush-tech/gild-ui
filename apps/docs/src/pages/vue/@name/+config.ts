import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('vue'),
  title: 'Vue component',
  description: 'Usage of a @gild-ui/vue component.',
} satisfies Config
