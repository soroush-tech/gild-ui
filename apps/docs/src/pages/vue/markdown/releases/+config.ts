import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('vue-markdown'),
  title: 'Markdown for Vue releases',
  description: 'What each release of @gild-ui/vue-markdown changed.',
} satisfies Config
