import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('vue'),
  title: 'Nuxt',
  description:
    'The Nuxt module of Gild UI, @gild-ui/nuxt: each page styled in its first HTML, with the theme script, the theme cookies and, when asked for, the static styles of the app in CSS files.',
} satisfies Config
