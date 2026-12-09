import { describe, it, expect } from 'vitest'
import { rewriteReadmeLink, rewriteReadmeLinks } from './rewriteReadmeLinks'

const BUTTON = 'packages/react/src/Button/README.md'
const VUE_ACCORDION = 'packages/vue/src/Accordion/README.md'

describe('rewriteReadmeLink', () => {
  it('maps a link to a README or a doc to its page, keeping its section', () => {
    expect(rewriteReadmeLink('../Pressable/README.md', BUTTON)).toBe('/react/Pressable/')
    expect(rewriteReadmeLink('../../docs/customization.md#slot-props', BUTTON)).toBe(
      '/react/customization/#slot-props'
    )
    expect(rewriteReadmeLink('../View/README.md', 'packages/vue/src/Button/README.md')).toBe(
      '/vue/View/'
    )
  })

  it("maps the links of a family's README to the pages of its members", () => {
    expect(rewriteReadmeLink('./AccordionSummary/README.md', VUE_ACCORDION)).toBe(
      '/vue/Accordion/AccordionSummary/'
    )
    expect(rewriteReadmeLink('./Tab/README.md', 'packages/react-hybrid/src/Tabs/README.md')).toBe(
      '/react-hybrid/Tabs/Tab/'
    )
  })

  it('points a link to a file with no page at the file on GitHub', () => {
    expect(rewriteReadmeLink('./LICENSE', 'packages/cli/README.md')).toBe(
      'https://github.com/soroush-tech/gild-ui/tree/main/packages/cli/LICENSE'
    )
  })

  it('passes through absolute URLs and anchors', () => {
    expect(rewriteReadmeLink('https://example.com/page', BUTTON)).toBe('https://example.com/page')
    expect(rewriteReadmeLink('#props', BUTTON)).toBe('#props')
  })
})

describe('rewriteReadmeLinks', () => {
  it('rewrites every link target in a source string', () => {
    const source = 'See [Sidebar](../Sidebar/) and [theming](../../docs/theming.md).'
    expect(rewriteReadmeLinks(source, BUTTON)).toBe(
      'See [Sidebar](/react/Sidebar/) and [theming](/react/theme/).'
    )
  })

  it('leaves text without links unchanged', () => {
    expect(rewriteReadmeLinks('No links here.', BUTTON)).toBe('No links here.')
  })
})
