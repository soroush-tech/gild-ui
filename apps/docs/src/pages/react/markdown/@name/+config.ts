import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('markdown'),
  title: 'Markdown component',
  description: 'Props and usage for a @gild-ui/react-markdown component.',
} satisfies Config
