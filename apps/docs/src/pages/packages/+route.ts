import { docsSection } from '#src/common/sectionRoute'

// The packages page exists only on the live site. A snapshot build is one package's docs, so
// the page moves aside there (it also has prerender: false).
export default docsSection() ? '/-packages' : '/packages'
