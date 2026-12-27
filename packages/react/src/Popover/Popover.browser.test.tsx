import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import { useState } from 'react'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, rtl } from '../engine'
import { Flex } from '@gild-ui/react-core/Flex'
import { View } from '@gild-ui/react-core/View'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { Popover, type PopoverOrigin } from './Popover'

// `left` and `right` of the origins are the start and end sides: in a right-to-left page the
// placement is the mirror of left to right, with the plugin and without it. The anchor sits at the
// start or the end of a row, which a right-to-left page turns round on its own, in a window with
// room on both sides of it - so a placement that is wrong is not put right by a flip.

const below = (horizontal: PopoverOrigin['horizontal']): PopoverOrigin => ({
  vertical: 'bottom',
  horizontal,
})
const top = (horizontal: PopoverOrigin['horizontal']): PopoverOrigin => ({
  vertical: 'top',
  horizontal,
})

function Placed({
  end = false,
  gutter = '200px',
  anchorOrigin,
  transformOrigin,
}: Readonly<{
  end?: boolean
  /** The room between the row's ends and the window's. */
  gutter?: string
  anchorOrigin: PopoverOrigin
  transformOrigin: PopoverOrigin
}>) {
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  return (
    <Flex
      flexDirection="row"
      pt="100px"
      px={gutter}
      justifyContent={end ? 'flex-end' : 'flex-start'}
    >
      <View ref={setAnchor} width="60px" height="20px" flexShrink={0} data-testid="anchor" />
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        anchorOrigin={anchorOrigin}
        transformOrigin={transformOrigin}
        shouldAutoFocus={false}
        slotProps={{ positioner: { 'data-testid': 'positioner' } }}
      >
        <View width="150px" height="40px" />
      </Popover>
    </Flex>
  )
}

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)('a popover in a %s page, with the plugin: %s', (dir, hasPlugin) => {
  beforeAll(async () => {
    await page.viewport(1000, 600)
  })
  afterEach(() => {
    document.documentElement.removeAttribute('dir')
  })
  afterAll(async () => {
    await page.viewport(414, 896)
    resetForTests()
    configure({ serverTheme: darkTheme })
  })

  const isRtl = dir === 'rtl'
  // The start and the end of a box, in the page's pixels.
  const startOf = (box: DOMRect) => (isRtl ? box.right : box.left)
  const endOf = (box: DOMRect) => (isRtl ? box.left : box.right)

  const show = async (props: Parameters<typeof Placed>[0]) => {
    resetForTests()
    configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
    document.documentElement.dir = dir
    renderWithTheme(<Placed {...props} />)
    await vi.waitFor(() => expect(screen.getByTestId('positioner')).toBeVisible())
    const positioner = screen.getByTestId('positioner')
    return {
      anchor: screen.getByTestId('anchor').getBoundingClientRect(),
      box: positioner.getBoundingClientRect(),
      positioner,
    }
  }

  it('lines its start edge up with the start edge of the anchor by default', async () => {
    const { anchor, box, positioner } = await show({
      anchorOrigin: below('left'),
      transformOrigin: top('left'),
    })
    expect(Math.abs(startOf(box) - startOf(anchor))).toBeLessThanOrEqual(1)
    expect(Math.abs(box.top - anchor.bottom)).toBeLessThanOrEqual(1)
    // It grows from its start edge.
    expect(positioner.style.transformOrigin).toBe(`${isRtl ? box.width : 0}px 0px`)
  })

  it('starts at the end edge of the anchor and runs on toward the end', async () => {
    const { anchor, box, positioner } = await show({
      anchorOrigin: top('right'),
      transformOrigin: top('left'),
    })
    expect(Math.abs(startOf(box) - endOf(anchor))).toBeLessThanOrEqual(1)
    expect(isRtl ? box.right <= anchor.left + 1 : box.left >= anchor.right - 1).toBe(true)
    expect(positioner.style.transformOrigin).toBe(`${isRtl ? box.width : 0}px 0px`)
  })

  it('lines its end edge up with the end edge of the anchor', async () => {
    const { anchor, box } = await show({
      anchorOrigin: below('right'),
      transformOrigin: top('right'),
      end: true,
    })
    expect(Math.abs(endOf(box) - endOf(anchor))).toBeLessThanOrEqual(1)
  })

  it('reads a number from the start edge', async () => {
    const { anchor, box } = await show({ anchorOrigin: below(20), transformOrigin: top('left') })
    expect(Math.abs(startOf(box) - (startOf(anchor) + (isRtl ? -20 : 20)))).toBeLessThanOrEqual(1)
  })

  it('turns to the start side of the anchor where the end has no room', async () => {
    const { anchor, box, positioner } = await show({
      anchorOrigin: top('right'),
      transformOrigin: top('left'),
      end: true,
      gutter: '40px',
    })
    expect(Math.abs(endOf(box) - startOf(anchor))).toBeLessThanOrEqual(1)
    // It grows from the edge that meets the anchor, its end edge.
    expect(positioner.style.transformOrigin).toBe(`${isRtl ? 0 : box.width}px 0px`)
  })
})
