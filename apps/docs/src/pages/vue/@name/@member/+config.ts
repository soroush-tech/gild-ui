import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('vue'),
  title: 'Vue component',
  description: 'Usage of a member of a family of @gild-ui/vue.',
} satisfies Config
