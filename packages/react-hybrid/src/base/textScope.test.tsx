import type { ComponentType } from 'react'
import { darkTheme } from '@gild-ui/core/theme'
import { platform } from '#root/test/platform'
import { probe } from '#root/test/probe'
import { renderThemed } from '#root/test/render'
import { StyleSheet } from '../engine/styleEngine'
import { styled } from '../style/styled'
import { BaseText, BaseView, TextScope, useTextScopeLines, useTextScopeStyle } from '.'

type Props = Record<string, unknown>
const Box = styled(BaseView)() as unknown as ComponentType<Props>
const Label = styled(BaseText)() as unknown as ComponentType<Props>
const Sized = styled(BaseText)({ fontSize: 20 }) as unknown as ComponentType<Props>
const { big } = StyleSheet.create({ big: { fontSize: 32 } })

// The web's text inherits its frame's type by CSS: the scope draws nothing there, and these read a phone's.
const onPhone = (style: Record<string, unknown>) =>
  platform.select<Record<string, unknown>>({ web: {}, native: style })

describe('TextScope', () => {
  it('gives the texts inside the colour and the type of the theme it names, on a phone', () => {
    renderThemed(
      <TextScope
        color="#123456"
        fontSize={1}
        lineHeight="base"
        fontFamily="mono"
        fontWeight="semiBold"
        letterSpacing="wide"
      >
        <Box>
          <Label data-testid="label">Saved</Label>
        </Box>
      </TextScope>
    )
    expect(platform.painted('label')).toMatchObject(
      onPhone({
        color: '#123456',
        fontSize: 14,
        lineHeight: 21,
        fontFamily: darkTheme.fonts.mono.toLowerCase(),
        fontWeight: 600,
      })
    )
    // A letter spacing in em is a share of the text's size: 0.05em of 14 points.
    const { letterSpacing } = platform.painted('label')
    platform.select({ web: () => {}, native: () => expect(letterSpacing).toBeCloseTo(0.7) })()
  })

  it('reads a letter spacing in em against the text own size, else 16 points', () => {
    renderThemed(
      <TextScope letterSpacing="wide">
        <Sized data-testid="sized">Sized</Sized>
        <Label data-testid="label">Label</Label>
      </TextScope>
    )
    expect(platform.painted('sized')).toMatchObject(onPhone({ letterSpacing: 1 }))
    expect(platform.painted('label')).toMatchObject(onPhone({ letterSpacing: 0.8 }))
  })

  it('reads the line height from the text own size, which wins', () => {
    renderThemed(
      <TextScope fontSize={1} lineHeight="base">
        <Sized data-testid="sized">Sized</Sized>
        <Label data-testid="styled" style={[[big]]}>
          Styled
        </Label>
      </TextScope>
    )
    expect(platform.painted('sized')).toMatchObject(onPhone({ fontSize: 20, lineHeight: 30 }))
    expect(platform.painted('styled')).toMatchObject(onPhone({ fontSize: 32, lineHeight: 48 }))
  })

  it('draws no line height with no size, and keeps what an outer scope names', () => {
    renderThemed(
      <TextScope color="#123456" fontWeight="bold">
        <TextScope lineHeight="base" fontWeight={undefined}>
          <Label data-testid="label">Inner</Label>
        </TextScope>
      </TextScope>
    )
    const painted = platform.painted('label')
    expect(painted).toMatchObject(onPhone({ color: '#123456', fontWeight: 700 }))
    expect(painted.lineHeight).toBe(platform.select({ web: 'normal', native: undefined }))
  })

  it('aligns the texts inside and clips them to its lines on a phone, where their own lines win', () => {
    const { Probe, last } = probe(useTextScopeLines)
    renderThemed(
      <TextScope textAlign="right" lines={1}>
        <Box>
          <Label data-testid="label">Clipped</Label>
          <Label data-testid="own" lines={2}>
            Own
          </Label>
        </Box>
        <Probe />
      </TextScope>
    )
    expect(platform.painted('label')).toMatchObject(onPhone({ textAlign: 'right' }))
    expect(
      ['label', 'own'].map((testId) => {
        const { numberOfLines, ellipsizeMode } = platform.hostProps(testId)
        return [numberOfLines, ellipsizeMode]
      })
    ).toEqual(
      platform.select<unknown[]>({
        web: [
          [undefined, undefined],
          [undefined, undefined],
        ],
        native: [
          [1, 'tail'],
          [2, 'tail'],
        ],
      })
    )
    expect(last()).toBe(platform.select({ web: undefined, native: 1 }))
  })

  it('leaves a text outside any scope in the theme text colour', () => {
    const { Probe, last } = probe(() => useTextScopeStyle(undefined))
    renderThemed(
      <>
        <Label data-testid="label">Plain</Label>
        <Probe />
      </>
    )
    expect(last()).toEqual(platform.select({ web: undefined, native: {} }))
    expect(platform.painted('label').fontSize).toBe(platform.select({ web: 16, native: undefined }))
  })
})
