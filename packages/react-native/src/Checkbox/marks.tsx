import { styled } from '@gild-ui/react-core/style/styled'

// The marks of Checkbox and Switch on a phone, drawn with views: a phone has no `<svg>` without an
// optional peer, and these are lines.

// A platform view takes only the props it knows: the marks' own stay with their styles.
const CheckStroke = styled('div', { label: 'CheckMark' })<{ tone: string; side: number | string }>(
  ({ tone, side }: { tone: string; side: number | string }) => ({
    width: typeof side === 'number' ? side * 0.35 : '30%',
    height: typeof side === 'number' ? side * 0.65 : '55%',
    marginBottom: typeof side === 'number' ? side * 0.15 : '12%',
    borderColor: tone,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    transform: 'rotate(45deg)',
  })
)

/** A check mark in `tone`: of `side` points, or of its box when no side is given. */
export function CheckMark({
  tone,
  side = '100%',
}: Readonly<{ tone: string; side?: number | string }>) {
  return <CheckStroke tone={tone} side={side} aria-hidden />
}

const CrossBox = styled('div', { label: 'CrossMark' })<{ side: number }>(
  ({ side }: { side: number }) => ({
    width: side,
    height: side,
    alignItems: 'center',
    justifyContent: 'center',
  })
)

const CrossStroke = styled('div', { label: 'CrossStroke' })<{
  tone: string
  side: number
  turn: string
}>(({ tone, side, turn }: { tone: string; side: number; turn: string }) => ({
  position: 'absolute',
  width: side * 0.7,
  height: 2,
  borderRadius: 1,
  backgroundColor: tone,
  transform: `rotate(${turn})`,
}))

/** A cross in `tone`, `side` points across. */
export function CrossMark({ tone, side }: Readonly<{ tone: string; side: number }>) {
  return (
    <CrossBox side={side} aria-hidden>
      <CrossStroke tone={tone} side={side} turn="45deg" />
      <CrossStroke tone={tone} side={side} turn="-45deg" />
    </CrossBox>
  )
}
