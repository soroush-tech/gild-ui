import type {
  TextScopeComponent,
  TextScopeProps,
  UseTextScopeLines,
  UseTextScopeStyle,
} from './TextScope.types'

/**
 * The colour and the type its texts take, unless they have their own: the web's text inherits them from
 * the element around it (CSS `color`, `font-size`, ...), which the frame's own style sets, so the scope
 * renders its content as it is.
 */
export const TextScope: TextScopeComponent = ({ children }: TextScopeProps) => children

/** Nothing on the web: its text inherits its type by CSS. */
export const useTextScopeStyle: UseTextScopeStyle = () => undefined

/** Nothing on the web: a frame clips its text by CSS (`text-overflow`). */
export const useTextScopeLines: UseTextScopeLines = () => undefined
