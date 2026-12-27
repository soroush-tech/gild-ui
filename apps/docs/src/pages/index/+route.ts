import { docsSection } from '#src/common/sectionRoute'

// The landing page exists only on the live site. Snapshot builds hand '/' to the
// section overview, so the landing moves aside (it also has prerender: false there).
export default docsSection() ? '/-landing' : '/'
