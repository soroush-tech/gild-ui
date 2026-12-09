import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('vue'),
  title: 'Gild UI for Vue',
  description:
    'Overview of @gild-ui/vue: the components of Gild UI for React, with the same names, props, slots and themes, as Vue 3 components.',
} satisfies Config
