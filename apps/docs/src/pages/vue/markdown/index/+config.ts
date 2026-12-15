import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('vue-markdown'),
  title: 'Markdown for Vue',
  description:
    'Overview of @gild-ui/vue-markdown: the Preview and CodeBlock of the markdown package, as Vue components.',
} satisfies Config
