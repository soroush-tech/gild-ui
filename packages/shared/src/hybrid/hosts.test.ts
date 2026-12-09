import { HEADING_TAGS, hostOfTag, isHeadingTag, roleOfTag, TEXT_TAGS } from './hosts'

describe('hybrid/hosts', () => {
  it.each(TEXT_TAGS)('takes <%s> for a text', (tag) => {
    expect(hostOfTag(tag)).toBe('text')
  })

  it.each([
    ['button', 'pressable'],
    ['img', 'image'],
    ['input', 'textInput'],
    ['textarea', 'textInput'],
    ['div', 'view'],
    ['section', 'view'],
    ['ul', 'view'],
  ])('takes <%s> for a %s', (tag, host) => {
    expect(hostOfTag(tag)).toBe(host)
  })

  it('knows the headings', () => {
    expect(HEADING_TAGS.every(isHeadingTag)).toBe(true)
    expect(isHeadingTag('p')).toBe(false)
  })

  it.each([
    ['nav', 'navigation'],
    ['ul', 'list'],
    ['ol', 'list'],
    ['li', 'listitem'],
    ['div', undefined],
  ])('tells a phone that <%s> is a %s', (tag, role) => {
    expect(roleOfTag(tag)).toBe(role)
  })
})
