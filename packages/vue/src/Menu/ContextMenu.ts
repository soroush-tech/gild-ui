import {
  cloneVNode,
  computed,
  defineComponent,
  h,
  provide,
  ref,
  useId,
  watch,
  type ComponentPublicInstance,
  type SlotsType,
} from 'vue'
import { splitAttributes } from '@gild-ui/shared/dom/splitAttributes'
import { isContextMenuKey } from '@gild-ui/shared/dom/menu'
import type { MenuCloseReason } from '@gild-ui/shared/props/Menu'
import type { PopoverPosition } from '@gild-ui/shared/props/Popover'
import { contextMenuRootStyles } from '@gild-ui/shared/styles/Menu'
import { styled } from '../styled'
import { declare, flag } from '../props'
import { mergeOverrides } from '../overrides'
import { useDefaultProps } from '../useDefaultProps'
import { elementOf, firstElement } from '../Tooltip/element'
import { MenuActivationContext } from './MenuContext'
import { MenuListSlot } from './MenuListSlot'
import { MenuPaper } from './MenuPaper'
import { useMenuPlacement } from './placement'
import { menuRows, useMenuSurface } from './useMenuSurface'
import type { ContextMenuEmits, ContextMenuProps, ContextMenuSlots } from './ContextMenu.types'

// The menu surface, under a slot of its own: `theme.components.Menu.styleOverrides.paper` styles every
// menu's surface, `ContextMenu`'s this one's alone.
const ContextMenuPaper = styled(MenuPaper, {
  name: 'ContextMenu',
  slot: 'paper',
  label: 'ContextMenuPaper',
})()

// The list, under a slot of its own as the surface is.
const ContextMenuList = styled(MenuListSlot, {
  name: 'ContextMenu',
  slot: 'list',
  label: 'ContextMenuList',
})()

// Lays nothing out of its own: the target keeps its place, and the list is fixed in the window.
const ContextMenuRoot = styled('div', { name: 'ContextMenu', label: 'ContextMenu' })(
  contextMenuRootStyles
)

type Reference = Element | ComponentPublicInstance | null

/**
 * @description A `MenuList` opened at the pointer by a right-click over its target, or at the focused
 * element by the context-menu key or Shift+F10. It is placed and closes as `Menu` does - Escape, a
 * chosen row or focus leaving - and gives focus back to where it was. The browser's own menu is held
 * back only when this one opens.
 */
export const ContextMenu = defineComponent<
  ContextMenuProps,
  ContextMenuEmits,
  string,
  SlotsType<ContextMenuSlots>
>(
  (props, { attrs, emit, slots }) => {
    const defaults = useDefaultProps('ContextMenu')
    const generatedListId = useId()
    const root = ref<Reference>(null)
    const surface = ref<Reference>(null)
    const openPoint = ref<PopoverPosition | null>(null)
    // Controlled, the app's `isOpen` and point say; on its own, the target's right-click did.
    const isControlled = computed(() => props.isOpen !== undefined)
    const point = computed(() =>
      isControlled.value ? (props.isOpen && props.anchorPosition) || null : openPoint.value
    )
    const isOpen = computed(() => point.value !== null)
    // Where focus was when the menu opened - it goes back there.
    let returnFocus: HTMLElement | null = null
    // Set while a close gives the focus back: its leaving the box is that close, not a blur.
    let isReturningFocus = false

    const { margin, renderSurface } = useMenuSurface(props, defaults, () => 'start')
    useMenuPlacement({
      isOpen: () => isOpen.value,
      anchor: () => elementOf(root.value),
      point: () => point.value,
      surface: () => elementOf(surface.value),
      placement: 'below',
      align: () => 'start',
      margin: () => margin.value,
    })

    // Opened by the app, the focus that was somewhere else goes back there as it does after a
    // right-click: read before the list takes it.
    watch(
      () => isControlled.value && isOpen.value,
      (opened) => {
        if (opened) returnFocus = document.activeElement as HTMLElement
      },
      { immediate: true, flush: 'sync' }
    )

    const openAt = (top: number, left: number) => {
      returnFocus = document.activeElement as HTMLElement
      openPoint.value = { top, left }
    }
    const close = (event: Event, reason: MenuCloseReason) => {
      if (!isControlled.value) openPoint.value = null
      emit('update:isOpen', false)
      emit('close', event, reason)
      if (reason === 'blur') return
      isReturningFocus = true
      returnFocus?.focus()
      isReturningFocus = false
    }
    provide(MenuActivationContext, (_value, event) => close(event, 'select'))

    const handleContextMenu = (event: MouseEvent) => {
      // Opened by the app, a right-click is the app's: the browser's own menu is left alone.
      if (isControlled.value) return
      event.preventDefault()
      openAt(event.clientY, event.clientX)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isControlled.value || !isContextMenuKey(event)) return
      event.preventDefault()
      // From the keyboard it opens at the focused element's start corner.
      const { bottom, left } = (event.target as HTMLElement).getBoundingClientRect()
      openAt(bottom, left)
    }
    const handleSurfaceKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close(event, 'escapeKey')
      }
      emit('keydown', event)
    }
    const handleFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null
      if (isOpen.value && !isReturningFocus && !(event.currentTarget as HTMLElement).contains(next))
        close(event, 'blur')
    }

    return () => {
      // Read here, not in the root's slot, so the menu itself renders again - and is placed - as it opens.
      const isListShown = isOpen.value
      const { slotProps, style } = props
      // `data-*` and `aria-*` go to the `role="menu"` list while it is open; `class` and `style` stay
      // on the root, the box around the target.
      const {
        class: className,
        'aria-label': ariaLabel,
        ...others
      }: Readonly<Record<string, unknown>> = attrs
      const [attributes] = splitAttributes(others)
      const target = firstElement(slots.target?.())
      const content = menuRows(props, slots)
      return h(
        ContextMenuRoot,
        {
          ref: root,
          ...mergeOverrides(slotProps?.root, { style, class: className }),
          onFocusout: handleFocusOut,
        },
        () => [
          target &&
            cloneVNode(target, { onContextmenu: handleContextMenu, onKeydown: handleKeyDown }),
          isListShown
            ? renderSurface({
                paper: ContextMenuPaper,
                list: ContextMenuList,
                surface,
                onKeydown: handleSurfaceKeyDown,
                onSelect: (value: string | number) => emit('select', value),
                listAttributes: {
                  id: props.id ?? generatedListId,
                  ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
                  ...attributes,
                },
                content,
              })
            : null,
        ]
      )
    }
  },
  {
    name: 'ContextMenu',
    inheritAttrs: false,
    props: {
      ...declare(
        'anchorPosition',
        'marginThreshold',
        'elevation',
        'borderRadius',
        'layer',
        'color',
        'textColor',
        'size',
        'items',
        'emptyLabel',
        'id',
        'slotProps',
        'style'
      ),
      isOpen: flag,
      dense: flag,
    },
    emits: {
      close: () => true,
      'update:isOpen': () => true,
      select: () => true,
      keydown: () => true,
    },
    slots: {},
  }
)
