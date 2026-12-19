import type { Config } from 'vike/types'
import { sectionPrerender } from '../../../common/sectionRoute'

export default {
  prerender: sectionPrerender('cli'),
  title: 'Command line',
  description:
    'npx @gild-ui/cli: create starts an app on Gild UI, init sets it up in an existing React app, and migrate moves an app to the latest version, each showing every change first.',
} satisfies Config
