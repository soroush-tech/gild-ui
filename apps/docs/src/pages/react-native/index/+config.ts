import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('react-native'),
  title: 'Gild UI for React Native',
  description:
    'Overview of @gild-ui/react-native: the components of Gild UI for React, with the same names, props, slots and themes, drawn with the views of a phone.',
} satisfies Config
