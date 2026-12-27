import type { ReactNode } from 'react'
import { BaseInline } from '../base'
import type { SharedStyleFunction, StyleTheme } from '../engine/styleEngine'
import { styled } from '../style/styled'

// The drawings of Checkbox, Radio and Switch, made of boxes and borders on both platforms: a frame or a
// ring, a filled box or disc with a check, a dash or a dot, and a cross. They are lines, which a view
// draws without a drawing library, and on the web a `span` (a label holds no `div`).

/**
 * A colour a mark is drawn in: a function of the theme a style is given, so that on the web it is the CSS
 * variable of its token and follows a switch of themes.
 */
export type Paint = (theme: StyleTheme) => string

const paintOf = (theme: StyleTheme, tone: Paint) => tone(theme)

/** A mark's own props style it and reach no element. */
const OWN = new Set(['tone', 'isFilled', 'isRound', 'side', 'turn', 'isShown'])
const shouldForwardProp = (prop: string) => !OWN.has(prop)

/**
 * One drawing of a state, as large as its box: on the web the root's selectors show the one of the
 * input's state (`className` names it); on a phone `isShown` does.
 */
const MarkSlot = styled(BaseInline, {
  label: 'ControlMark',
  shouldForwardProp,
})<{ isShown: boolean }>(({ isShown }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: '100%',
  native: { display: isShown ? 'flex' : 'none' },
}))

/** The drawing of one state: `className` is the web's hook for the root's selectors, `isShown` a phone's. */
export function Mark({
  className,
  isShown,
  children,
}: Readonly<{ className: string; isShown: boolean; children: ReactNode }>) {
  return (
    <MarkSlot className={className} isShown={isShown} aria-hidden>
      {children}
    </MarkSlot>
  )
}

interface BoxProps {
  tone: Paint
  isFilled: boolean
  isRound?: boolean
}

/** A frame (or a ring), or a filled box; either centres what it holds. */
const boxStyles: SharedStyleFunction<StyleTheme, BoxProps> = ({
  theme,
  tone,
  isFilled,
  isRound,
}) => {
  const shape = { display: 'flex', alignItems: 'center', justifyContent: 'center' } as const
  if (isFilled)
    return {
      ...shape,
      width: '100%',
      height: '100%',
      borderRadius: 3,
      backgroundColor: paintOf(theme, tone),
    }
  return {
    ...shape,
    boxSizing: 'border-box',
    width: '84%',
    height: '84%',
    borderRadius: isRound ? 9999 : 2.5,
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: paintOf(theme, tone),
  }
}

const BoxShape = styled(BaseInline, {
  label: 'ControlBox',
  shouldForwardProp,
})<BoxProps>(boxStyles)

/** The box of a checkbox, or the ring of a radio (`isRound`): a frame, or filled with what it holds. */
export function Box({
  tone,
  isFilled,
  isRound,
  children,
}: Readonly<BoxProps & { children?: ReactNode }>) {
  return (
    <BoxShape tone={tone} isFilled={isFilled} isRound={isRound}>
      {children}
    </BoxShape>
  )
}

const DashShape = styled(BaseInline, {
  label: 'ControlDash',
  shouldForwardProp,
})<{ tone: Paint }>(({ theme, tone }) => ({
  display: 'flex',
  width: '50%',
  height: 2,
  borderRadius: 1,
  backgroundColor: paintOf(theme, tone),
}))

const DotShape = styled(BaseInline, {
  label: 'ControlDot',
  shouldForwardProp,
})<{ tone: Paint }>(({ theme, tone }) => ({
  display: 'flex',
  width: '50%',
  height: '50%',
  borderRadius: 9999,
  backgroundColor: paintOf(theme, tone),
}))

/** The dash of an indeterminate checkbox, in `tone`. */
export function Dash({ tone }: Readonly<{ tone: Paint }>) {
  return <DashShape tone={tone} />
}

/** The dot of a chosen radio, in `tone`. */
export function Dot({ tone }: Readonly<{ tone: Paint }>) {
  return <DotShape tone={tone} />
}

interface StrokeProps {
  tone: Paint
  side?: number
}

/** A check: two borders of a box, turned. Of `side` points, or of the box it is in. */
const checkStyles: SharedStyleFunction<StyleTheme, StrokeProps> = ({ theme, tone, side }) => ({
  display: 'flex',
  boxSizing: 'border-box',
  width: side === undefined ? '30%' : side * 0.35,
  height: side === undefined ? '55%' : side * 0.65,
  marginBottom: side === undefined ? '12%' : side * 0.15,
  borderStyle: 'solid',
  borderColor: paintOf(theme, tone),
  borderTopWidth: 0,
  borderLeftWidth: 0,
  borderBottomWidth: 2,
  borderRightWidth: 2,
  transform: 'rotate(45deg)',
})

const CheckStroke = styled(BaseInline, {
  label: 'CheckMark',
  shouldForwardProp,
})<StrokeProps>(checkStyles)

/** A check mark in `tone`: of `side` points, or of the box it is in. */
export function CheckMark({ tone, side }: Readonly<StrokeProps>) {
  return <CheckStroke tone={tone} side={side} aria-hidden />
}

const CrossBox = styled(BaseInline, {
  label: 'CrossMark',
  shouldForwardProp,
})<{ side: number }>(({ side }) => ({
  display: 'flex',
  width: side,
  height: side,
  alignItems: 'center',
  justifyContent: 'center',
}))

const CrossStroke = styled(BaseInline, {
  label: 'CrossStroke',
  shouldForwardProp,
})<{ tone: Paint; side: number; turn: string }>(({ theme, tone, side, turn }) => ({
  position: 'absolute',
  width: side * 0.7,
  height: 2,
  borderRadius: 1,
  backgroundColor: paintOf(theme, tone),
  transform: turn,
}))

/** A cross in `tone`, `side` points across. */
export function CrossMark({ tone, side }: Readonly<{ tone: Paint; side: number }>) {
  return (
    <CrossBox side={side} aria-hidden>
      <CrossStroke tone={tone} side={side} turn="rotate(45deg)" />
      <CrossStroke tone={tone} side={side} turn="rotate(-45deg)" />
    </CrossBox>
  )
}
