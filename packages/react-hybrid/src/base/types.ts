import type {
  ButtonHTMLAttributes,
  ComponentType,
  ElementType,
  FunctionComponent,
  HTMLAttributes,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from 'react'
import type { PortalContainer } from '@gild-ui/shared/props/Portal'
import type { TouchSlop } from '@gild-ui/shared/hybrid/touch'
import type { SharedAnyStyleInput, StyleTheme } from '../engine/styleEngine'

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

/**
 * A base element: a function component of the declared props and its `ref`, the same type on both
 * platforms. The `ref` holds the web's element, or a phone's view: a component reads it through a seam.
 */
export type Base<P> = FunctionComponent<P & { ref?: Ref<unknown> }>

/** The props of `BaseView`: the attributes of the web, a tag or a component as `as`, and `onLayout`. */
export interface BaseViewProps extends Omit<HTMLAttributes<HTMLElement>, 'style'> {
  /** The tag (`'section'`, `'h2'`) or the component to render. A tag is what it means on a phone: a heading is a text, a `button` a pressable. */
  as?: ElementType
  /** Called with the layout of the view once it is laid out, and when its size changes. */
  onLayout?: (event: LayoutEvent) => void
}

/** The level of a heading: its tag on the web (`h1`..`h6`), its `aria-level` on a phone. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

/** The props of `BaseHeading`: a view's, and its level as `aria-level` (default `2`); no `as`, the level is its tag. */
export interface BaseHeadingProps extends Omit<BaseViewProps, 'as' | 'aria-level'> {
  /** The level: the tag on the web (`h3` for `3`), the level the screen reader is told on a phone. */
  'aria-level'?: HeadingLevel
}

/** A link, on the web an anchor's: on a phone a press opens `href` in the system unless `onClick` prevented it. */
export interface BaseLinkProps {
  /** The address a press opens: an anchor's on the web, opened in the system on a phone after `onClick`, unless it called `event.preventDefault()`. */
  href?: string
  /** The anchor's `target`; a phone opens every address in the system. */
  target?: string
  /** The anchor's `rel`; ignored on a phone. */
  rel?: string
}

/** The props of `BaseText`: a view's, `lines`, the most lines it shows before an ellipsis, and a link's. */
export interface BaseTextProps extends BaseViewProps, BaseLinkProps {
  /** The most lines the text shows; what does not fit ends in an ellipsis. */
  lines?: number
}

/** Where a press went in and out: React Native's shape, on both platforms, in pixels. */
export interface PressEvent {
  nativeEvent: {
    /** From the start of the element pressed: its left edge, as a phone counts. */
    locationX: number
    /** From the top of the element pressed. */
    locationY: number
    /** From the left of the page. */
    pageX: number
    /** From the top of the page. */
    pageY: number
  }
}

/**
 * The props of `BasePressable`: a button's attributes of the web, `as`, a link's, and the press. On the
 * web it is the element `as` names, else an anchor with `href`, else a `button`; any other element is a
 * button to the keyboard (`role`, a tab stop, Enter and Space). On a phone it is always the platform's
 * pressable: a string `as`, `type`, `target` and `rel` are not read, `role` is `button` (`link` with
 * `href`), and `aria-pressed` is a toggle button's `aria-checked`.
 */
export interface BasePressableProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'style'>, BaseLinkProps {
  /** The tag or the component to render, on the web. */
  as?: ElementType
  /** `false` takes it out of the keyboard's order, while it still presses. Default: in it. */
  focusable?: boolean
  /** A press starts: the primary button or a finger goes down on it. */
  onPressIn?: (event: PressEvent) => void
  /** A press ends: the button or the finger goes up, or leaves it. */
  onPressOut?: (event: PressEvent) => void
  /** Called with the layout of the pressable once it is laid out, and when its size changes. */
  onLayout?: (event: LayoutEvent) => void
  /**
   * How far, in points, a press is felt outside each edge, on a phone: its `Pressable`'s `hitSlop`, which
   * grows a small control to a fingertip and draws nothing. The web takes no such area.
   */
  hitSlop?: TouchSlop
}

/** How an image fills its box. */
export type ImageFit = 'cover' | 'contain' | 'fill' | 'none'

/** The props of `BaseImage`: an image's attributes of the web, and how it fills its box. */
export interface BaseImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'style'> {
  /** How the image fills its box: `cover` crops it, `contain` shows all of it, `fill` stretches it, `none` keeps its size. */
  fit?: ImageFit
}

/**
 * The props of `BaseTextInput`: the attributes of a text field of the web, `as` (`'textarea'` for many
 * lines), and what one platform alone reads. A phone maps the web's: `type` to its keyboard (a
 * `password` hidden), `disabled` and `readOnly` to `editable`, `value` to a string, `onChange` with
 * `event.target.value`, `onKeyDown` with `{ key }`, and `id`, `aria-*` and `autoComplete` (when it knows
 * the hint) as they are; `name`, `required` and `inputSize` are the web's alone.
 */
export type BaseTextInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>,
  'style'
> & {
  /** `'textarea'` for a field of many lines. */
  as?: ElementType
  /** The element that is the field in place of the platform's: the web's tag, or a phone's text input, given the mapped props. */
  host?: ElementType
  /** Grows with its text, from `minRows` to `maxRows` on the web; a phone's field of many lines grows by itself. */
  autoResize?: boolean
  /** The least lines a growing field shows, on the web. */
  minRows?: number | string
  /** The most lines a growing field shows before it scrolls, on the web. */
  maxRows?: number | string
  /** The width in characters (the web's `size` attribute); a phone has none. */
  inputSize?: number
  /** The colour of the placeholder on a phone; the web's is a style (`::placeholder`). */
  placeholderTextColor?: string
  /** Called when the return key submits a field of one line, on a phone; on the web the return key is `onKeyDown` alone. */
  onSubmitEditing?: (event: unknown) => void
  /** Steps the value up (`1`) or down (`-1`) for a phone's screen reader (its increment and decrement actions); the web's are its arrow keys. */
  onAdjust?: (direction: 1 | -1) => void
  /** Steps the value by the mouse wheel while the field has the focus, on the web; a phone has no wheel. */
  onWheelStep?: (direction: 1 | -1) => void
  /** The name a phone's screen reader gives the field; the web names it by its label element. */
  accessibilityLabel?: string
  /** The hint a phone's screen reader reads after its name; the web's is `aria-describedby`. */
  accessibilityHint?: string
  /** The id of the text that names the field, on a phone (Android's link); the web's is the label's `for`. */
  accessibilityLabelledBy?: string
}

/** Which ways a scroll view scrolls: down, sideways, or both. */
export type ScrollViewAxes = 'y' | 'x' | 'both'

/** A width and a height, in pixels. */
export interface ScrollSize {
  width: number
  height: number
}

/**
 * What `onScroll` is called with: React Native's shape, on both platforms. `contentOffset.x` counts
 * from the start edge, so it is never negative, right to left too.
 */
export interface ScrollEvent {
  nativeEvent: {
    /** How far it is scrolled: down, and from the start edge. */
    contentOffset: { x: number; y: number }
    /** The size of what scrolls. */
    contentSize: ScrollSize
    /** The size of the view of it. */
    layoutMeasurement: ScrollSize
  }
}

/** The props of `BaseScrollView`: a view's, the ways it scrolls, its scrollbar, and its scroll. */
export interface BaseScrollViewProps extends Omit<BaseViewProps, 'onScroll'> {
  /** Scrolls sideways instead of down: `axes="x"`. */
  horizontal?: boolean
  /** Which ways it scrolls. Default: `'y'`, or `'x'` with `horizontal`. A phone scrolls `both` one way at a time, a sideways view inside a downward one. */
  axes?: ScrollViewAxes
  /** Hides the platform's scrollbar, for one drawn over the content instead. */
  hidesScrollbar?: boolean
  /** Called as it scrolls. */
  onScroll?: (event: ScrollEvent) => void
  /** Called with the size of what scrolls once it is laid out, and when it changes. */
  onContentSizeChange?: (width: number, height: number) => void
  /**
   * Whether a press reaches what is in it while a phone's keyboard is up: `'handled'` lets a press its
   * content takes (an option under a field) through, and keeps the keyboard. The platform's default
   * (`'never'`) takes the first press to put the keyboard away. The web has no such keyboard.
   */
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled'
  /**
   * The indices of the children that stick to the top as a phone's scroll view scrolls down (a table's
   * head). The web sticks an element by its style (`position: sticky`), and does not read these.
   */
  stickyHeaderIndices?: number[]
  /** Scrolls inside a scroll view of its own way (Android's nested scrolling), on a phone. The web's always does. */
  nestedScrollEnabled?: boolean
}

/** Where to scroll a scroll view to: down (`y`) and from the start edge (`x`), at once or `animated`. */
export interface ScrollTarget {
  x?: number
  y?: number
  animated?: boolean
}

/** Scrolls the element of a `BaseScrollView` (what its `ref` holds) to `target`. */
export type ScrollTo = (element: unknown, target: ScrollTarget) => void

/**
 * Brings an element inside a scroll view (what its `ref` holds) into view, the nearest way, as the keys
 * walk to it (a highlighted option); nothing on a phone, whose finger scrolls and whose keys walk nothing.
 */
export type ScrollIntoView = (element: unknown) => void

/** What `useGridTracks` reads: the props of a grid that place its items. */
export interface GridTrackProps {
  /** `true` for the theme's layout, or a layout of its own: what `layoutAt` reads. */
  layout?: boolean | { readonly [key: string]: unknown }
  gap?: unknown
  rowGap?: unknown
  columnGap?: unknown
  gridGap?: unknown
  gridRowGap?: unknown
  gridColumnGap?: unknown
  gridTemplateColumns?: unknown
  alignItems?: unknown
}

/** What a grid renders inside: its items as they are on the web, its rows of cells on a phone. */
export interface GridTracks {
  /** The items, or the rows that hold them. */
  content: ReactNode
  /** On a phone, the space between two rows, in points. */
  rowGap?: number
}

/**
 * The tracks of a grid: on the web the items as they are, laid out by CSS grid; on a phone, which has
 * none, rows of flex cells from the columns, the items' `span` and the gaps, at the window's breakpoint.
 */
export type UseGridTracks = (props: GridTrackProps, children: ReactNode) => GridTracks

/** The props of `PortalHost`. */
export interface PortalHostProps {
  /** The app: its screens, which the content of the portals is laid over. A named host renders them first, then the content of its portals. */
  children?: ReactNode
  /**
   * Makes it a named place, where it stands, for the portals that name it (`host`): a box that takes no
   * room of its own on the web (`display: contents`), the content in place on a phone. A name is unique
   * in the app (from `useId`).
   */
  name?: string
}

/** The props of `BasePortal`. */
export interface BasePortalProps {
  /** What is rendered out of place. */
  children?: ReactNode
  /** Renders the children in place. */
  disablePortal?: boolean
  /** Where it renders on the web: an element, or a function that returns one; the document's body with none. A phone renders into its `PortalHost`, and ignores it. */
  container?: PortalContainer
  /** Renders into the `PortalHost` of this `name`, where it stands, in place of `container`, on both platforms; nothing while there is none. */
  host?: string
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
  /**
   * The base element's own styles, first of all: on the web a base renders its element unstyled, and its
   * looks (a text's `lines`, a scroll view's overflow) are written with the component's in one rule.
   */
  styles?: readonly SharedAnyStyleInput<StyleTheme>[]
}

/** How `styled` styles `target` on this platform. */
export type PlatformOptions = (target: ElementType) => PlatformStyling
