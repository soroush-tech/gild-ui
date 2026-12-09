// No alias import: the post-build script checkRoutes.ts loads this module relatively, under tsx.

/**
 * The path of the page a file of the build is: `vue/Accordion/index.html` is `/vue/Accordion/`. The
 * 404 page is served at any path, so its links are read from the root.
 */
export const pagePathOf = (file: string): string =>
  file === '404.html' ? '/' : `/${file.replace(/index\.html$/, '')}`

/**
 * The links of a page of the build: the `href` of each of its elements, but a preload's, which is a
 * file the page loads (the image of a demo), not a link.
 */
export const linksOf = (html: string): string[] =>
  [...html.matchAll(/<\w+\s[^>]*>/g)].flatMap(([tag]) => {
    const href = /\shref="([^"]+)"/.exec(tag)?.[1]
    return href && !/\srel="preload"/.test(tag) ? [href] : []
  })

/**
 * Where a link of a page leads on the site at `origin`, resolved against the page as a browser does -
 * a relative link (`./Accordion/README.md`) too: its path, or undefined for a link off the site.
 */
export const sitePathOfLink = (href: string, page: string, origin: string): string | undefined => {
  const url = new URL(href, `${origin}${page}`)
  return url.origin === origin ? decodeURI(url.pathname) : undefined
}

/**
 * The links of a page of the build (`file`, its path in the build) that lead to nothing on the site
 * at `origin`: each link to the site, absolute or relative, is to a page or a file that `exists` -
 * and not to the former site's `/design-system/` paths.
 */
export const brokenLinksOf = (
  html: string,
  file: string,
  origin: string,
  exists: (path: string) => boolean
): string[] =>
  linksOf(html).filter((href) => {
    const target = sitePathOfLink(href, pagePathOf(file), origin)
    // The 404 page names itself.
    if (target === undefined || (file === '404.html' && target === '/404/')) return false
    return target.startsWith('/design-system/') || !exists(target)
  })
