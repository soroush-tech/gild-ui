import { tokenOf } from './syntax'

describe('tokenOf', () => {
  it.each([
    [['hljs-keyword'], 'keyword'],
    [['hljs-built_in'], 'keyword'],
    [['hljs-string'], 'string'],
    [['hljs-number'], 'number'],
    [['hljs-title', 'function_'], 'title'],
    [['hljs-attr'], 'title'],
    [['hljs-property'], 'constant'],
    [['hljs-tag'], 'tag'],
    [['hljs-name'], 'tag'],
    [['hljs-type'], 'type'],
  ] as const)('gives %j the colour %s', (classes, color) => {
    expect(tokenOf(classes)).toEqual({ color })
  })

  it('dims a comment, in italic', () => {
    expect(tokenOf(['hljs-comment'])).toEqual({ color: 'comment', italic: true })
  })

  it('lets a rule of two classes win over one of a class, as the CSS does', () => {
    expect(tokenOf(['hljs-title', 'class_'])).toEqual({ color: 'type' })
    expect(tokenOf(['hljs-variable', 'constant_'])).toEqual({ color: 'constant' })
    expect(tokenOf(['hljs-variable'])).toEqual({ color: 'tag' })
    expect(tokenOf(['hljs-meta', 'prompt_'])).toEqual({ color: 'comment', italic: true })
    expect(tokenOf(['hljs-meta'])).toEqual({ color: 'tag' })
  })

  it('lets the later rule win between two of a class', () => {
    expect(tokenOf(['hljs-keyword', 'hljs-string'])).toEqual({ color: 'string' })
  })

  it('takes an emphasis apart from a colour', () => {
    expect(tokenOf(['hljs-strong'])).toEqual({ bold: true })
    expect(tokenOf(['hljs-emphasis', 'hljs-string'])).toEqual({ color: 'string', italic: true })
  })

  it('gives a token no look when its classes name none', () => {
    expect(tokenOf(['hljs-unknown'])).toEqual({})
    expect(tokenOf([])).toEqual({})
  })
})
