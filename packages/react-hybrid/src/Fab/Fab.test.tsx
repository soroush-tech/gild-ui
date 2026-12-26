import { createRef } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { hostsOf, painted } from '#react-native-stand-in'
import { platform } from '#root/test/platform'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '..'
import { Icon } from '../Icon'
import { Fab } from '.'

const { tight } = StyleSheet.create({ tight: { marginTop: 4 } })
const { primary, secondary } = darkTheme.palette
const lower = (color: string) => color.toLowerCase()
const px = (length: string | number) => Number.parseFloat(String(length))

/** The rules the web's engine wrote, as text. */
const webRules = () =>
  [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('\n')

/** Whether a rule of the element's own classes is for `pseudo` (`:hover`, `::after`), on the web. */
const hasRule = (testId: string, pseudo: string) => {
  const classes = [...(document.querySelector(`[data-testid="${testId}"]`)?.classList ?? [])]
  return [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .some((rule) => classes.some((name) => rule.includes(`.${name}${pseudo}`)))
}

const extended = {
  'data-testid': 'fab',
  variant: 'extended' as const,
  startIcon: <span>+</span>,
  slotProps: {
    label: { 'data-testid': 'label' },
    labelText: { 'data-testid': 'text' },
  },
}

describe('Fab', () => {
  it('is a contained button, a circle as tall as an avatar of its size, raised on a shadow', () => {
    renderThemed(
      <Fab data-testid="fab" aria-label="Add">
        +
      </Fab>
    )
    const side = px(darkTheme.avatar.md)
    expect(platform.hostName('fab')).toBe(platform.select({ web: 'button', native: 'Pressable' }))
    expect(platform.hostProps('fab')['aria-label']).toBe('Add')
    expect(platform.painted('fab')).toMatchObject({
      backgroundColor: lower(primary.main),
      height: side,
      width: side,
      minWidth: side,
      borderRadius: 9999,
      paddingLeft: 0,
      paddingTop: 0,
    })
    expect(platform.painted('fab')).toMatchObject(
      platform.select<Record<string, unknown>>({
        // jsdom computes no `box-shadow`: the web's shadow is `theme.shadows[6]`.
        web: {},
        native: { elevation: 6, shadowRadius: 6 },
      })
    )
  })

  it('lifts under the pointer on the web, and keeps a touch target of a finger', () => {
    renderThemed(<Fab data-testid="fab" aria-label="Add" />)
    expect(platform.select({ web: hasRule('fab', ':hover'), native: true })).toBe(true)
    expect(platform.select({ web: hasRule('fab', '::after'), native: true })).toBe(true)
  })

  it('does not lift while disabled', () => {
    renderThemed(<Fab data-testid="fab" aria-label="Add" disabled />)
    expect(platform.select({ web: hasRule('fab', ':hover'), native: false })).toBe(false)
    expect(platform.painted('fab').opacity).toBe(0.5)
  })

  it('darkens while it is pressed', () => {
    renderThemed(<Fab data-testid="fab" aria-label="Add" />)
    expect(
      platform.select<() => unknown>({
        web: () => hasRule('fab', ':active'),
        native: () => {
          platform.pressIn('fab')
          return platform.painted('fab').backgroundColor
        },
      })()
    ).toBe(platform.select<unknown>({ web: true, native: lower(primary.dark) }))
  })

  it('is a pill with its icon and its label on one line when extended', () => {
    renderThemed(<Fab {...extended}>Create</Fab>)
    expect(platform.textOf('fab')).toBe('+Create')
    expect(platform.painted('fab')).toMatchObject({
      paddingLeft: px(darkTheme.space[2]),
      paddingRight: px(darkTheme.space[3]),
      minWidth: px(darkTheme.avatar.md),
    })
    expect(platform.painted('fab').width).not.toBe(px(darkTheme.avatar.md))
    expect(platform.painted('label')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { display: 'grid', gridTemplateColumns: '1fr' },
        native: { flexShrink: 1 },
      })
    )
    expect(platform.painted('text')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: {
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          textIndent: px(darkTheme.space[1.5]),
        },
        native: { marginStart: px(darkTheme.space[1.5]), textTransform: 'uppercase' },
      })
    )
    expect(platform.hostProps('text')).toMatchObject(
      platform.select<Record<string, unknown>>({ web: {}, native: { numberOfLines: 1 } })
    )
  })

  it('draws a circle with `isCollapsed`, its label kept and clipped to nothing', () => {
    renderThemed(
      <Fab {...extended} isCollapsed>
        Create
      </Fab>
    )
    expect(platform.textOf('text')).toBe('Create')
    expect(platform.painted('fab')).toMatchObject({ paddingLeft: 0, paddingRight: 0 })
    expect(platform.painted('label')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { gridTemplateColumns: '0fr' },
        native: { width: 0, overflow: 'hidden' },
      })
    )
  })

  it('ignores `isCollapsed` and `startIcon` when circular, and puts its content in the label', () => {
    renderThemed(
      <Fab data-testid="fab" aria-label="Add" isCollapsed startIcon={<span>icon</span>}>
        +
      </Fab>
    )
    expect(platform.textOf('fab')).toBe('+')
  })

  // Inside a text, iOS sets a view (the icon's drawing) on the text's baseline, below the middle of the fab:
  // a phone's circular fab sets its icon in a centred view, and only text - a character or a number - in
  // its label, a text.
  it("sets a circular fab's icon in a centred view on a phone, its text in the label", () => {
    const { unmount } = renderThemed(
      <Fab data-testid="fab" aria-label="Add">
        <Icon name="add" color="inherit" />
      </Fab>
    )
    platform.select({
      web: () => expect(platform.textOf('fab')).toBe(''),
      native: () => {
        expect(hostsOf('Text')).toHaveLength(0)
        expect(hostsOf('View').map((view) => painted(view))).toContainEqual({
          alignItems: 'center',
          justifyContent: 'center',
        })
      },
    })()
    unmount()
    renderThemed(<Fab aria-label="Add">+</Fab>)
    expect(hostsOf('Text').length).toBe(platform.select({ web: 0, native: 1 }))
  })

  it('takes its colour and its size, and the defaults of `theme.components.Fab`', () => {
    const theme = {
      ...darkTheme,
      components: { Fab: { defaultProps: { color: 'secondary' as const, size: 'lg' as const } } },
    }
    renderThemed(
      <>
        <Fab data-testid="themed" aria-label="Add" />
        <Fab data-testid="own" aria-label="Add" color="primary" size="sm" />
      </>,
      theme
    )
    expect(platform.painted('themed')).toMatchObject({
      backgroundColor: lower(secondary.main),
      height: px(darkTheme.avatar.lg),
    })
    expect(platform.painted('own')).toMatchObject({
      backgroundColor: lower(primary.main),
      height: px(darkTheme.avatar.sm),
    })
  })

  it('takes an extended variant from the theme', () => {
    const theme = {
      ...darkTheme,
      components: { Fab: { defaultProps: { variant: 'extended' as const } } },
    }
    renderThemed(
      <Fab data-testid="fab" slotProps={{ labelText: { 'data-testid': 'text' } }}>
        Create
      </Fab>,
      theme
    )
    expect(platform.textOf('text')).toBe('Create')
  })

  it('takes its margin props, `slotProps.root` and `style`, and gives its element to `ref`', () => {
    const ref = createRef<HTMLButtonElement>()
    renderThemed(
      <Fab
        data-testid="fab"
        aria-label="Add"
        ref={ref}
        m={1}
        slotProps={{ root: { 'aria-describedby': 'hint' } }}
        style={tight}
      />
    )
    expect(platform.painted('fab')).toMatchObject(
      platform.select<Record<string, unknown>>({
        web: { marginTop: 4, marginLeft: px(darkTheme.space[1]) },
        native: { marginTop: 4, margin: px(darkTheme.space[1]) },
      })
    )
    expect(platform.hostProps('fab')['aria-describedby']).toBe('hint')
    expect(
      platform.select<unknown>({ web: ref.current?.tagName, native: platform.hostProps('fab').ref })
    ).toEqual(platform.select<unknown>({ web: 'BUTTON', native: expect.anything() }))
  })

  it('moves with the theme on the web, and holds still under reduced motion', () => {
    renderThemed(<Fab data-testid="fab" aria-label="Add" />)
    expect(
      platform.select({
        web: /prefers-reduced-motion/.test(webRules()),
        native: true,
      })
    ).toBe(true)
  })
})
