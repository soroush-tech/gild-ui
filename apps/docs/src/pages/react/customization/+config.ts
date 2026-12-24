import type { Config } from 'vike/types'
import { sectionPrerender } from '#src/common/sectionRoute'

export default {
  prerender: sectionPrerender('react'),
  title: 'How to customize',
  description:
    'Per-component customization via theme.components: defaultProps, styleOverrides, variants, and slot props.',
} satisfies Config
