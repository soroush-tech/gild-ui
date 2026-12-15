import { describe, it, expect } from 'vitest'
import { brokenLinksOf, linksOf, pagePathOf, sitePathOfLink } from './pageLinks'

const ORIGIN = 'https://gild-ui.soroush.design'

describe('pagePathOf', () => {
  it('is the path of the folder of an index page, and the root for the 404 page', () => {
    expect(pagePathOf('index.html')).toBe('/')
    expect(pagePathOf('vue/Accordion/index.html')).toBe('/vue/Accordion/')
    expect(pagePathOf('404.html')).toBe('/')
  })
})

describe('linksOf', () => {
  it("is the href of each element, but a preload's", () => {
    const html = [
      '<link rel="icon" href="/favicon.ico">',
      '<link rel="preload" as="image" href="placeholder"/>',
      '<a class="x" href="./Tab/README.md">Tab</a>',
      '<a href="#props">Props</a><a>none</a>',
    ].join('')
    expect(linksOf(html)).toEqual(['/favicon.ico', './Tab/README.md', '#props'])
  })
})

describe('sitePathOfLink', () => {
  it('resolves a link against its page, as a browser does', () => {
    expect(sitePathOfLink('./Tab/README.md', '/react-hybrid/Tabs/', ORIGIN)).toBe(
      '/react-hybrid/Tabs/Tab/README.md'
    )
    expect(sitePathOfLink('../View/', '/vue/Button/', ORIGIN)).toBe('/vue/View/')
    expect(sitePathOfLink('/react/Button/#props', '/vue/', ORIGIN)).toBe('/react/Button/')
    expect(sitePathOfLink(`${ORIGIN}/react/`, '/vue/', ORIGIN)).toBe('/react/')
    expect(sitePathOfLink('#props', '/vue/Button/', ORIGIN)).toBe('/vue/Button/')
  })

  it('is undefined for a link off the site', () => {
    expect(sitePathOfLink('https://github.com/x', '/vue/', ORIGIN)).toBeUndefined()
    expect(sitePathOfLink('mailto:someone@example.com', '/vue/', ORIGIN)).toBeUndefined()
  })
})

describe('brokenLinksOf', () => {
  const pages = ['/', '/vue/', '/vue/Accordion/', '/vue/Accordion/Accordion/', '/favicon.ico']
  const exists = (path: string) => pages.includes(path)

  it('names a relative link that leads nowhere, as an absolute one', () => {
    const html = [
      '<a href="./Accordion/">ok</a>',
      '<a href="./Accordion/README.md">relative</a>',
      '<a href="../Nope/">up</a>',
      '<a href="/vue/Gone/">absolute</a>',
      '<a href="/design-system/Button/">former</a>',
      '<link rel="icon" href="/favicon.ico">',
      '<a href="https://github.com/x">off the site</a>',
      '<a href="#top">anchor</a>',
    ].join('')
    expect(brokenLinksOf(html, 'vue/Accordion/index.html', ORIGIN, exists)).toEqual([
      './Accordion/README.md',
      '../Nope/',
      '/vue/Gone/',
      '/design-system/Button/',
    ])
  })

  it('lets the 404 page name itself', () => {
    expect(brokenLinksOf('<a href="/404/">x</a>', '404.html', ORIGIN, exists)).toEqual([])
    expect(brokenLinksOf('<a href="/404/">x</a>', 'index.html', ORIGIN, exists)).toEqual(['/404/'])
  })
})
