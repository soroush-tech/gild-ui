import type { PageContext } from 'vike/types'

const title = (pageContext: PageContext): string => pageContext.routeParams.member

export default title
