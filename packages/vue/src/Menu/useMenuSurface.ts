import {
  computed,
  h,
  provide,
  type Component,
  type ComputedRef,
  type Ref,
  type VNodeChild,
} from 'vue'
import { useTheme } from '@umber-style/vue'
import type { MenuAlign } from '@gild-ui/shared/props/Menu'
import { mergeOverrides } from '../overrides'
import { firstElement } from '../Tooltip/element'
import { MenuItem } from '../MenuItem/MenuItem'
import { MenuContext, type MenuContextValue } from './MenuContext'
import { MenuItems } from './MenuItems'
import type { MenuProps, MenuSlots } from './Menu.types'

/** What a menu's theme defaults give its surface and its rows. */
type MenuSurfaceDefaults = Pick<
  MenuProps,
  | 'marginThreshold'
  | 'elevation'
  | 'layer'
  | 'borderRadius'
  | 'color'
  | 'textColor'
  | 'size'
  | 'dense'
>

/** What `Menu` and `ContextMenu` share of their props: the look of the surface and of its rows. */
type MenuSurfaceProps = MenuSurfaceDefaults & Pick<MenuProps, 'slotProps'>

/** What a menu draws its surface with. */
export interface MenuSurfaceOptions {
  /** The surface, and the `role="menu"` list in it: each menu's own slots of them. */
  paper: Component
  list: Component
  /** Set to the surface, which the menu places. */
  surface: Ref<unknown>
  onKeydown: (event: KeyboardEvent) => void
  onSelect: (value: string | number) => void
  /** The list's own attributes: its id, its name, and the app's `data-*` and `aria-*`. */
  listAttributes: Record<string, unknown>
  /** The list's rows, or the empty row (`menuRows`). */
  content: VNodeChild
}

/**
 * The rows of a menu: `items`, or the default slot; with none, the one disabled `emptyLabel` row, if
 * it has one.
 */
export function menuRows(
  props: Pick<MenuProps, 'items' | 'emptyLabel'>,
  slots: Pick<MenuSlots, 'default' | 'emptyLabel'>
): VNodeChild {
  const rows = props.items ? h(MenuItems, { items: props.items }) : slots.default?.()
  const hasRows = props.items ? props.items.length > 0 : firstElement(rows) !== undefined
  const emptyLabel =
    slots.emptyLabel !== undefined || props.emptyLabel != null
      ? h(MenuItem, { disabled: true }, () => slots.emptyLabel?.() ?? props.emptyLabel)
      : null
  return hasRows ? rows : emptyLabel
}

/**
 * The surface of a `Menu` or a `ContextMenu`: its margin, elevation and layer from its props, then its
 * theme defaults, given to its lists and submenus (`MenuContext`), and how to draw it. Call it in
 * `setup`.
 */
export function useMenuSurface(
  props: MenuSurfaceProps,
  defaults: ComputedRef<MenuSurfaceDefaults>,
  align: () => MenuAlign
): {
  margin: ComputedRef<number>
  renderSurface: (options: MenuSurfaceOptions) => VNodeChild
} {
  const theme = useTheme()
  const margin = computed(() =>
    Number.parseFloat(
      String(theme.value.space[props.marginThreshold ?? defaults.value.marginThreshold ?? 2])
    )
  )
  const elevation = computed(() => props.elevation ?? defaults.value.elevation ?? 8)
  const layer = computed(() => props.layer ?? defaults.value.layer ?? 'modal')
  provide(
    MenuContext,
    computed<MenuContextValue>(() => ({
      align: align(),
      margin: margin.value,
      elevation: elevation.value,
      layer: layer.value,
      listProps: props.slotProps?.list,
    }))
  )

  const renderSurface = ({
    paper,
    list,
    surface,
    onKeydown,
    onSelect,
    listAttributes,
    content,
  }: MenuSurfaceOptions) =>
    h(
      paper,
      {
        ...mergeOverrides(props.slotProps?.paper),
        ref: surface,
        elevation: elevation.value,
        layer: layer.value,
        margin: margin.value,
        borderRadius: props.borderRadius ?? defaults.value.borderRadius,
        onKeydown,
      },
      () =>
        h(
          list,
          {
            ...mergeOverrides(props.slotProps?.list),
            ...listAttributes,
            shouldAutoFocus: true,
            onSelect,
            color: props.color ?? defaults.value.color,
            textColor: props.textColor ?? defaults.value.textColor,
            size: props.size ?? defaults.value.size,
            dense: props.dense ?? defaults.value.dense,
            width: '100%',
          },
          () => content
        )
    )
  return { margin, renderSurface }
}
