import readme from 'packages/nuxt/README.md?raw'
import { DocPage } from '#src/common/DocPage/DocPage'

// The Nuxt module, `@gild-ui/nuxt`: its README, as `platformGuides` of the registry names it.
export default function Page() {
  return <DocPage source={readme} file="packages/nuxt/README.md" title="Nuxt" />
}
