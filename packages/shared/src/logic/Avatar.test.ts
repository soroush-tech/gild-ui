import { resolveAvatar } from './Avatar'

describe('resolveAvatar', () => {
  it('takes the theme defaults, else the built-in ones', () => {
    expect(resolveAvatar({}, {})).toEqual({
      variant: 'circular',
      size: 'md',
      ringColor: 'primary',
      ringWidth: 'thin',
    })
    expect(
      resolveAvatar({ defaults: { avatarVariant: 'rounded', avatarSize: 'lg' } }, {})
    ).toMatchObject({ variant: 'rounded', size: 'lg' })
  })

  it('lets its own props win', () => {
    expect(
      resolveAvatar(
        { defaults: { avatarVariant: 'rounded' } },
        { variant: 'square', size: 'sm', ringColor: 'secondary', ringWidth: 'thick' }
      )
    ).toEqual({ variant: 'square', size: 'sm', ringColor: 'secondary', ringWidth: 'thick' })
  })
})
