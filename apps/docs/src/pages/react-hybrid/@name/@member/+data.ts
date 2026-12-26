import type { PageContext } from 'vike/types'
import { socialMeta, type HeadMeta } from '#src/renderer/head'

export function data(pageContext: PageContext): HeadMeta {
  const { name, member } = pageContext.routeParams
  return {
    meta: socialMeta({
      title: member,
      description: `Usage of ${member} of @gild-ui/react-hybrid/${name}.`,
    }),
  }
}
