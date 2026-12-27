import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('vue-markdown'),
  title: 'Vue markdown component',
  description: 'Usage of a @gild-ui/vue-markdown component.',
} satisfies Config
