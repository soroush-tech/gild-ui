import type {
  ButtonHTMLAttributes,
  ComponentType,
  ElementType,
  FunctionComponent,
  HTMLAttributes,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react'

// The one declaration of each base element and seam: the web file and the `.native` file of a pair
// are both annotated with these types, and the two type checks of the package (`tsconfig.json`,
// `tsconfig.native.json`) prove that they agree. A component reads only these.

/** Where a view is laid out, in its parent: React Native's shape, on both platforms. */
export interface LayoutRectangle {
  x: number
  y: number
  width: number
  height: number
}

/** What `onLayout` is called with: once when the view is laid out, and again when its size changes. */
export interface LayoutEvent {
  nativeEvent: { layout: LayoutRectangle }
}

/** A base element: a function component of the declared props, the same type on both platforms. */
export type Base<P> = FunctionComponent<P>

/** The props of `BaseView`: the attributes of the web, a tag or a component as `as`, and `onLayout`. */
export interface BaseViewProps extends Omit<HTMLAttributes<HTMLElement>, 'style'> {
  /** The tag (`'section'`, `'h2'`) or the component to render. A tag is what it means on a phone: a heading is a text, a `button` a pressable. */
  as?: ElementType
  /** Called with the layout of the view once it is laid out, and when its size changes. */
  onLayout?: (event: LayoutEvent) => void
}

/** The props of `BaseText`: a view's, and `lines`, the most lines it shows before an ellipsis. */
export interface BaseTextProps extends BaseViewProps {
  /** The most lines the text shows; what does not fit ends in an ellipsis. */
  lines?: number
}

/** The props of `BasePressable`: a button's attributes of the web, and `as`. */
export interface BasePressableProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'style'> {
  /** The tag or the component to render. */
  as?: ElementType
}

/** How an image fills its box. */
export type ImageFit = 'cover' | 'contain' | 'fill' | 'none'

/** The props of `BaseImage`: an image's attributes of the web, and how it fills its box. */
export interface BaseImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'style'> {
  /** How the image fills its box: `cover` crops it, `contain` shows all of it, `fill` stretches it, `none` keeps its size. */
  fit?: ImageFit
}

/** The props of `BaseTextInput`: the attributes of a text field of the web, and `as` (`'textarea'` for many lines). */
export type BaseTextInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>,
  'style'
> & {
  /** `'textarea'` for a field of many lines. */
  as?: ElementType
}

/** The props of `BaseScrollView`: a view's, and the direction it scrolls in. */
export interface BaseScrollViewProps extends BaseViewProps {
  /** Scrolls sideways instead of down. */
  horizontal?: boolean
}

/** The props of `PortalHost`. */
export interface PortalHostProps {
  /** The app: its screens, which the content of the portals is laid over. */
  children?: ReactNode
}

/** The props of `BasePortal`. */
export interface BasePortalProps {
  /** What is rendered out of place. */
  children?: ReactNode
  /** Renders the children in place. */
  disablePortal?: boolean
}

/** A component that also takes `onLayout`. */
export type WithLayout = <P extends object>(
  component: ComponentType<P>
) => ComponentType<P & { onLayout?: (event: LayoutEvent) => void }>

/** What a test of a prop name answers: whether the element takes it. */
export type AttributeTest = (prop: string) => boolean

/** How `styled` (`../style/styled`) styles a target on this platform. */
export interface PlatformStyling {
  /** What the engine styles: the target, or on a phone a component made to take `as` back. */
  target: ElementType
  /** Whether the target takes a prop of this name. */
  isAttribute: AttributeTest
  /** What a phone reads differently, mapped before anything else (`onClick` to `onPress`, ...); none on the web. */
  mapProps?: (props: Record<string, unknown>) => Record<string, unknown>
}

/** How `styled` styles `target` on this platform. */
export type PlatformOptions = (target: ElementType) => PlatformStyling
