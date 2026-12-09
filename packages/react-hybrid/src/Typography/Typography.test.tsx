import { render } from '@testing-library/react'
import { resetForTests } from 'umber-style/testing'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '../../test/platform'
import { renderThemed } from '../../test/render'
import { StyleSheet } from '..'
import { configure } from '../engine'
import { View } from '../View'
import { Typography } from '.'

const { faint } = StyleSheet.create({ faint: { opacity: 0.4 } })

describe('Typography', () => {
  it('is the tag of its variant on the web, and a text on a phone', () => {
    renderThemed(
      <>
        <Typography data-testid="body">Body</Typography>
        <Typography data-testid="title" variant="h1">
          Title
        </Typography>
      </>
    )
    expect(platform.hostName('body')).toBe(platform.select({ web: 'p', native: 'Text' }))
    expect(platform.hostName('title')).toBe(platform.select({ web: 'h1', native: 'Text' }))
    expect(platform.hostProps('title').role).toBe(
      platform.select({ web: undefined, native: 'heading' })
    )
    expect(platform.textOf('title')).toBe('Title')
  })

  it('draws the size, weight, spacing and case of its variant', () => {
    renderThemed(
      <Typography data-testid="overline" variant="overline">
        Label
      </Typography>
    )
    expect(platform.painted('overline')).toMatchObject({
      fontSize: 12,
      fontWeight: 500,
      // An em of the web is of the text's own size; a phone takes 16 points for it.
      letterSpacing: platform.select({ web: 1.2, native: 1.6 }),
      textTransform: 'uppercase',
    })
  })

  it('draws a case a phone lacks on the web alone', () => {
    const theme = {
      ...darkTheme,
      typography: {
        ...darkTheme.typography,
        caption: { ...darkTheme.typography.caption, textTransform: 'full-width' as const },
      },
    }
    renderThemed(
      <Typography data-testid="caption" variant="caption">
        Caption
      </Typography>,
      theme
    )
    expect(platform.painted('caption').textTransform).toBe(
      platform.select({ web: 'full-width', native: undefined })
    )
  })

  it('aligns its text, and inherits the alignment on the web alone', () => {
    renderThemed(
      <>
        <Typography data-testid="center" align="center">
          Centre
        </Typography>
        <View textAlign="right">
          <Typography data-testid="inherit" align="inherit">
            Inherit
          </Typography>
        </View>
      </>
    )
    expect(platform.painted('center')).toMatchObject({ textAlign: 'center' })
    expect(platform.painted('inherit').textAlign).toBe(
      platform.select({ web: 'right', native: undefined })
    )
  })

  it('leaves half its size below it with `gutterBottom`', () => {
    renderThemed(
      <>
        <Typography data-testid="body" gutterBottom>
          Body
        </Typography>
        <Typography data-testid="inherit" variant="inherit" gutterBottom>
          Inherit
        </Typography>
      </>
    )
    expect(platform.painted('body').marginBottom).toBe(8)
    expect(platform.painted('inherit').marginBottom).toBe(8)
  })

  it('takes the smallest size for its gutter on a phone when no variant has a size', () => {
    const { fontSize: _size, ...body1 } = darkTheme.typography.body1
    // A provider merges its theme over the one above it: the theme is the app's base theme instead.
    resetForTests()
    configure({ serverTheme: { ...darkTheme, typography: { ...darkTheme.typography, body1 } } })
    render(
      <Typography data-testid="inherit" variant="inherit" gutterBottom>
        Inherit
      </Typography>
    )
    expect(platform.painted('inherit').marginBottom).toBe(platform.select({ web: 8, native: 6 }))
  })

  it('keeps to one line with `noWrap`, ending in an ellipsis', () => {
    renderThemed(
      <Typography data-testid="line" noWrap>
        A long line
      </Typography>
    )
    expect(
      platform.select({
        web: platform.painted('line'),
        native: platform.hostProps('line'),
      })
    ).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        native: { numberOfLines: 1, ellipsizeMode: 'tail' },
      })
    )
  })

  it('reads its colour and style props against the theme', () => {
    renderThemed(
      <Typography data-testid="text" color="secondary" mt={1}>
        Text
      </Typography>
    )
    expect(platform.painted('text')).toMatchObject({
      color: darkTheme.text.secondary.toLowerCase(),
      marginTop: 8,
    })
  })

  it('renders the tag `as` names over its variant, and takes `style`', () => {
    renderThemed(
      <Typography data-testid="label" as="label" variant="h2" style={faint}>
        Label
      </Typography>
    )
    expect(platform.hostName('label')).toBe(platform.select({ web: 'label', native: 'Text' }))
    expect(platform.painted('label')).toMatchObject({ opacity: 0.4, fontSize: 32 })
  })

  it('takes the looks of `theme.components.Typography`', () => {
    const theme = {
      ...darkTheme,
      components: { Typography: { styleOverrides: { root: { opacity: 0.7 } } } },
    }
    renderThemed(<Typography data-testid="text">Text</Typography>, theme)
    expect(platform.painted('text')).toMatchObject({ opacity: 0.7 })
  })
})
