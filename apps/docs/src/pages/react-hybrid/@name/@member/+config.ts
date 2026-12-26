import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('react-hybrid'),
  title: 'React Hybrid component',
  description: 'Usage of a member of a family of @gild-ui/react-hybrid.',
} satisfies Config
