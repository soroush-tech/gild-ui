import {
  DOC_LINK,
  docPagePath,
  isPlatformSection,
  platformLinkTarget,
  sections,
} from '@gild-ui/docs-content'
import { allDocComponents, componentLinkPath, type DocsSection } from 'src/common/nav'
import { GITHUB_TREE } from 'src/common/packages'
import { sectionPath } from 'src/common/sectionPath'
import { SITE_SECTIONS } from 'src/common/siteSections'

/**
 * Rewrites a single relative README link target to its in-site route. READMEs link
 * siblings as `../Other/README.md` (a family member as `../Menu/MenuItems/README.md` from outside
 * its family) and package docs as `../../docs/customization.md` (`./customization.md` from one of
 * the docs); lifted into the site those files live at section routes instead. A linked component
 * resolves to its own package's section - a family member to its page under its entry - keeping a
 * `#section` the link ends in; a linked package folder, to its section of the site, or to that
 * folder on GitHub when the site has none. A README of Vue or React Native (`from`) links a
 * component of its own package, and the React package's files, by their folders
 * (`platformLinkTarget`). Absolute URLs, anchors, and unrecognized targets pass through unchanged.
 */
export const rewriteReadmeLink = (href: string, from?: DocsSection): string => {
  const platformTarget = from && isPlatformSection(from) && platformLinkTarget(href, from)
  if (platformTarget) return sectionPath(platformTarget.section, platformTarget.path)

  const docsMatch = DOC_LINK.exec(href)
  const docPath = docsMatch && docPagePath(docsMatch[1])
  if (docPath) return sectionPath('react', docPath) + (docsMatch[2] ?? '')

  const componentMatch =
    /(?:\.\.\/)+(?:[A-Z][A-Za-z0-9]*\/)?([A-Z][A-Za-z0-9]*)\/(?:README\.md)?(#[\w-]+)?$/.exec(href)
  if (componentMatch) {
    const item = allDocComponents.find((component) => component.name === componentMatch[1])
    if (item) return sectionPath(item.pkg, componentLinkPath(item, componentMatch[2]))
  }

  // A package README's link to another package's folder (`../vue`) is that package's section, or,
  // for a package the site has no pages for (`../mcp`), its folder on GitHub.
  const packageMatch = /^\.\.\/([a-z][\w-]*)\/?$/.exec(href)
  const linked = packageMatch && Object.values(sections).find(({ dir }) => dir === packageMatch[1])
  if (linked) {
    const onSite = SITE_SECTIONS.find((id) => id === linked.id)
    return onSite ? sectionPath(onSite, '/') : `${GITHUB_TREE}/packages/${linked.dir}`
  }

  return href
}

/**
 * Rewrites every markdown link target in a README source string via `rewriteReadmeLink`; `from`
 * is the section the README is a page of.
 */
export const rewriteReadmeLinks = (readme: string, from?: DocsSection): string =>
  readme.replace(/\]\(([^)\s]+)\)/g, (_full, href: string) => `](${rewriteReadmeLink(href, from)})`)
