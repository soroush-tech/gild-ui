import { MARKDOWN_LINK, readmeLinkTarget } from '@gild-ui/docs-content'
import { sectionPath } from '#src/common/sectionPath'

/**
 * Rewrites a single link of a markdown file of the repo (`from`, its path from the repo's root) to
 * where it leads on the site (`readmeLinkTarget`): a relative link to a README or a doc is the page
 * that file is, keeping a `#section` it ends in; a link to a file the site has no page of, that file
 * on GitHub. Absolute URLs and anchors pass through unchanged.
 */
export const rewriteReadmeLink = (href: string, from: string): string => {
  const target = readmeLinkTarget(href, from)
  return typeof target === 'string' ? target : sectionPath(target.section, target.path)
}

/** Rewrites every link of a markdown file of the repo (`from`) via `rewriteReadmeLink`. */
export const rewriteReadmeLinks = (markdown: string, from: string): string =>
  markdown.replace(MARKDOWN_LINK, (_link, href: string) => `](${rewriteReadmeLink(href, from)})`)
