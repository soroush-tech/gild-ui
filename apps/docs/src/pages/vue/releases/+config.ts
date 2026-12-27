import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('vue'),
  title: 'Gild UI for Vue releases',
  description: 'What each release of @gild-ui/vue changed.',
} satisfies Config
