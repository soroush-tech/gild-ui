import { syntaxDark } from './codeBlockData'
import { syntaxStyles } from './codeBlockSyntax'

describe('syntaxStyles', () => {
  it('colours the code and each highlight class from the theme', () => {
    const styles = syntaxStyles({ theme: { syntax: syntaxDark } })
    expect(styles).toMatchObject({ color: syntaxDark.base, fontFamily: syntaxDark.font })
    expect(
      styles[
        '& .hljs-keyword, & .hljs-built_in, & .hljs-literal, & .hljs-selector-tag, & .hljs-selector-pseudo, & .hljs-selector-attr'
      ]
    ).toEqual({
      color: syntaxDark.keyword,
    })
    expect(styles['& .hljs-comment, & .hljs-quote, & .hljs-doctag, & .hljs-meta.prompt_']).toEqual({
      color: syntaxDark.comment,
      fontStyle: 'italic',
    })
  })
})
