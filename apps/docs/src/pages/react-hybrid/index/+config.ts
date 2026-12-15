import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-hybrid'),
  title: 'Gild UI for React Hybrid',
  description:
    'Overview of @gild-ui/react-hybrid: the components of Gild UI for React, with the same names, props, slots and themes, written once for the web and React Native.',
} satisfies Config
