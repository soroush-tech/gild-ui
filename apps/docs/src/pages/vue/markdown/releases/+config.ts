import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('vue-markdown'),
  title: 'Markdown for Vue releases',
  description: 'What each release of @gild-ui/vue-markdown changed.',
} satisfies Config
