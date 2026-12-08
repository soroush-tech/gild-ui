import {
  createElement,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type ElementType,
  type Ref,
} from 'react'
import type { Base, BaseTextInputProps } from './types'

type FieldElement = HTMLInputElement | HTMLTextAreaElement

// Typed open: the field takes the attributes of an `input` or, with `as`, of a `textarea` or the host's.
// It renders its element unstyled: `styled` writes a component's styles in one rule and gives it the class.
const Field = ({ as = 'input', ...props }: Record<string, unknown>) =>
  createElement(as as ElementType, props)

/** A field that grows with its text: its height, from `minRows` to `maxRows` lines, scrolling beyond. */
const grow = (field: FieldElement, minRows?: number | string, maxRows?: number | string) => {
  const style = getComputedStyle(field)
  const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2
  const paddingY = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom)
  field.style.height = 'auto'
  const { scrollHeight } = field
  const min = minRows === undefined ? 0 : Number(minRows) * lineHeight + paddingY
  const max = maxRows === undefined ? Infinity : Number(maxRows) * lineHeight + paddingY
  field.style.height = `${Math.min(max, Math.max(min, scrollHeight))}px`
  field.style.overflow = scrollHeight > max ? 'auto' : 'hidden'
}

/**
 * Steps a focused field by the mouse wheel, up for a wheel up: a listener of the document's own, as
 * the page must not scroll while it turns, which a listener of React cannot prevent.
 */
const useWheelStep = (
  field: { current: FieldElement | null },
  onStep: ((direction: 1 | -1) => void) | undefined
) => {
  const step = useRef(onStep)
  useEffect(() => {
    step.current = onStep
  })
  const isOn = onStep !== undefined
  useEffect(() => {
    if (!isOn) return undefined
    const element = field.current as HTMLElement
    const handleWheel = (event: WheelEvent) => {
      if (element.ownerDocument.activeElement !== element) return
      event.preventDefault()
      const stepBy = step.current as (direction: 1 | -1) => void
      stepBy(event.deltaY < 0 ? 1 : -1)
    }
    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => element.removeEventListener('wheel', handleWheel)
  }, [field, isOn])
}

function WebTextInput({
  as,
  host,
  inputSize,
  autoResize,
  minRows,
  maxRows,
  onWheelStep,
  onChange,
  ref,
  // A phone's alone: the return key is `onKeyDown` here, and a screen reader steps by the arrow keys.
  onSubmitEditing: _onSubmitEditing,
  onAdjust: _onAdjust,
  ...props
}: BaseTextInputProps & { ref?: Ref<FieldElement> }) {
  const field = useRef<FieldElement>(null)
  useImperativeHandle(ref, () => field.current as FieldElement)
  useWheelStep(field, onWheelStep)
  // A growing field takes the height of its text when it is drawn, when its value or its bounds change,
  // and as it is typed in.
  useLayoutEffect(() => {
    if (autoResize) grow(field.current as FieldElement, minRows, maxRows)
  }, [autoResize, props.value, minRows, maxRows])
  const handleChange = (event: ChangeEvent<FieldElement>) => {
    if (autoResize) grow(event.currentTarget, minRows, maxRows)
    onChange?.(event as ChangeEvent<HTMLInputElement & HTMLTextAreaElement>)
  }
  return <Field {...props} as={host ?? as} size={inputSize} ref={field} onChange={handleChange} />
}

/** A field of text: an `input` on the web, a `textarea` with `as`, or the element `host` names. */
export const BaseTextInput = WebTextInput as Base<BaseTextInputProps>
