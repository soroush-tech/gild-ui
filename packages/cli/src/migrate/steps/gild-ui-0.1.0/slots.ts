// The `slotProps` of a component of the old package. A slot takes `style`, `className`, `data-*` and
// `aria-*`, and nothing else: what is not one of them is reported with its line (CMP-008). The one
// slot that has a new name, a Popover's `paper`, is renamed (CMP-009). Every other slot of 2.2.0 is
// declared by the same name and stays as it is: `slotProps.list` of a Menu and a ContextMenu too,
// but its `onKeyDown`, which is the `onKeyDown` prop of the component now (CMP-010).
import type {
  File,
  JSXAttribute,
  JSXOpeningElement,
  Node,
  ObjectExpression,
  ObjectProperty,
} from '@babel/types'
import { inventoryFinding } from './data'
import type { FileReport, ImportEditor } from './imports'
import { lineAt, nameOfKey, walk, type Edit } from './source'

const SLOT_KEY = /^(?:className|style|data-.*|aria-.*)$/

/** The `slotProps={{ ... }}` attribute and its object, when it is written out. */
function slotObject(
  element: JSXOpeningElement
): { attribute: JSXAttribute; object: ObjectExpression } | undefined {
  for (const attribute of element.attributes) {
    if (attribute.type !== 'JSXAttribute' || attribute.name.name !== 'slotProps') continue
    const { value } = attribute
    if (value?.type === 'JSXExpressionContainer' && value.expression.type === 'ObjectExpression')
      return { attribute, object: value.expression }
  }
  return undefined
}

/** Whether a node is a name or a path of names (`keys`, `props.onKey`): an expression that can move as it is. */
function isPath(node: Node): boolean {
  if (node.type === 'Identifier') return true
  return node.type === 'MemberExpression' && !node.computed && isPath(node.object)
}

const MENUS = new Set(['Menu', 'ContextMenu'])

/** The name an object property is written with, when it is a plain one. */
const keyOf = (property: ObjectExpression['properties'][number]): string | undefined =>
  property.type === 'SpreadElement' || property.computed ? undefined : nameOfKey(property.key)

interface Collector {
  text: string
  edits: Edit[]
  add: (node: Node, id: string, detail?: string) => void
}

/** A Popover's `paper` is `root` now: it is renamed, or reported when it cannot be. The slot's name after that. */
function renameSlot(
  { text, edits, add }: Collector,
  component: string,
  slots: ObjectExpression,
  slot: ObjectProperty
): string | undefined {
  const name = keyOf(slot)
  if (component !== 'Popover' || name !== 'paper') return name
  if (slot.shorthand || slots.properties.some((other) => keyOf(other) === 'root')) {
    add(
      slot,
      'CMP-009',
      'This `paper` could not be renamed: the object has a `root` already, or `paper` is shorthand.'
    )
    return name
  }
  const quote = slot.key.type === 'StringLiteral' ? text[slot.key.start!] : ''
  edits.push({ start: slot.key.start!, end: slot.key.end!, text: `${quote}root${quote}` })
  return 'root'
}

/** The `onKeyDown` of a menu's `list` slot becomes the `onKeyDown` prop of the component, or is reported. */
function moveKeyDown(
  { text, edits, add }: Collector,
  element: JSXOpeningElement,
  attribute: JSXAttribute,
  parts: ObjectExpression['properties'],
  index: number
): void {
  const part = parts[index]
  const hasOwn = element.attributes.some(
    (item) => item.type === 'JSXAttribute' && item.name.name === 'onKeyDown'
  )
  if (part.type === 'ObjectProperty' && isPath(part.value) && !hasOwn) {
    // The property goes, with the comma that joins it to its neighbour.
    const next = parts[index + 1]
    const previous = parts[index - 1]
    const start = next || !previous ? part.start! : previous.end!
    const end = next ? next.start! : part.end!
    edits.push({ start, end, text: '' })
    const { start: from, end: to } = part.value
    edits.push({
      start: attribute.end!,
      end: attribute.end!,
      text: ` onKeyDown={${text.slice(from!, to!)}}`,
    })
  } else {
    add(
      part,
      'CMP-010',
      'This `onKeyDown` could not be moved: the component has an `onKeyDown` already, or the value is not a name.'
    )
  }
}

/** Every slot of one element's `slotProps`. */
function planSlots(
  collector: Collector,
  element: JSXOpeningElement,
  component: string,
  found: { attribute: JSXAttribute; object: ObjectExpression }
): void {
  for (const slot of found.object.properties) {
    if (slot.type !== 'ObjectProperty') continue
    const name = renameSlot(collector, component, found.object, slot)
    if (slot.value.type !== 'ObjectExpression') continue
    const parts = slot.value.properties
    parts.forEach((part, index) => {
      const key = keyOf(part)
      if (key === undefined || SLOT_KEY.test(key)) return
      if (MENUS.has(component) && name === 'list' && key === 'onKeyDown') {
        moveKeyDown(collector, element, found.attribute, parts, index)
      } else {
        collector.add(part, 'CMP-008', `\`slotProps.${name}.${key}\` is not a slot prop.`)
      }
    })
  }
}

export function planSlotProps(text: string, ast: File, imports: ImportEditor) {
  const edits: Edit[] = []
  const reports: FileReport[] = []
  const add = (node: Node, id: string, detail?: string) =>
    reports.push({ line: lineAt(text, node.start!), ...inventoryFinding(id, detail) })
  const collector: Collector = { text, edits, add }

  walk(ast.program, (node) => {
    if (node.type !== 'JSXOpeningElement' || node.name.type !== 'JSXIdentifier') return
    const component = imports.locals.get(node.name.name)?.imported
    const found = slotObject(node)
    if (!component || !found) return
    planSlots(collector, node, component, found)
  })
  return { edits, reports }
}
