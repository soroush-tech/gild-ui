import { resetForTests } from '@umber-style/react/testing'
import { screen } from '@testing-library/react'
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure, rtl } from '../engine'
import { View } from '@gild-ui/react-core/View'
import { renderWithTheme } from '../utils/test/renderWithTheme'
import { ScrollArea } from './ScrollArea'

// In a right-to-left page `scrollLeft` is 0 at the start, on the right, and runs negative: the
// thumb of a row stays at the edge the content starts from, with the plugin and without it.

const THUMB_INSET = 12

describe.each([
  ['ltr', false],
  ['rtl', false],
  ['ltr', true],
  ['rtl', true],
] as const)(
  'the sideways thumb of a ScrollArea in a %s page, with the plugin: %s',
  (dir, hasPlugin) => {
    afterEach(() => {
      document.documentElement.removeAttribute('dir')
    })
    afterAll(() => {
      resetForTests()
      configure({ serverTheme: darkTheme })
    })

    it('sits at the start edge at the start, and at the end edge at the end', async () => {
      resetForTests()
      configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
      document.documentElement.dir = dir
      renderWithTheme(
        <ScrollArea axes="x" width="200px" aria-label="Row" tabIndex={0}>
          <View width="1000px">Wide</View>
        </ScrollArea>
      )
      const box = screen.getByRole('region', { name: 'Row' })
      const thumb = () => document.querySelector('[data-scroll-thumb]') as HTMLElement
      await vi.waitFor(() => expect(thumb()).toBeTruthy())
      const isRtl = dir === 'rtl'
      const edges = () => {
        const area = box.getBoundingClientRect()
        const bar = thumb().getBoundingClientRect()
        return { left: bar.left - area.left, right: area.right - bar.right }
      }

      await vi.waitFor(() => expect(edges()[isRtl ? 'right' : 'left']).toBeLessThan(THUMB_INSET))
      expect(edges()[isRtl ? 'left' : 'right']).toBeGreaterThan(100)

      box.scrollLeft = (isRtl ? -1 : 1) * (box.scrollWidth - box.clientWidth)
      await vi.waitFor(() => expect(edges()[isRtl ? 'left' : 'right']).toBeLessThan(THUMB_INSET))
      expect(edges()[isRtl ? 'right' : 'left']).toBeGreaterThan(100)
    })

    // A browser draws its own scrollbar at the end edge: the left of a right-to-left page.
    it('runs its downward track along the end edge, the thumb inside it', async () => {
      resetForTests()
      configure({ serverTheme: darkTheme, ...(hasPlugin && { plugins: [rtl()] }) })
      document.documentElement.dir = dir
      renderWithTheme(
        <ScrollArea axes="y" maxHeight="100px" width="200px" aria-label="Column" tabIndex={0}>
          <View height="1000px">Tall</View>
        </ScrollArea>
      )
      const box = screen.getByRole('region', { name: 'Column' })
      const thumb = () => document.querySelector('[data-scroll-thumb]') as HTMLElement
      await vi.waitFor(() => expect(thumb()).toBeTruthy())
      const area = box.getBoundingClientRect()
      const track = (thumb().parentElement as HTMLElement).getBoundingClientRect()
      const bar = thumb().getBoundingClientRect()
      const isRtl = dir === 'rtl'
      expect(isRtl ? track.left - area.left : area.right - track.right).toBeLessThan(1)
      expect(isRtl ? area.right - track.right : track.left - area.left).toBeGreaterThan(100)
      expect(bar.left).toBeGreaterThanOrEqual(track.left)
      expect(bar.right).toBeLessThanOrEqual(track.right)
    })
  }
)
