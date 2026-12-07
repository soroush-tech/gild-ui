// What only a person can decide, found in the text of a source file: each place is reported with
// its line and the inventory's words for it. Nothing here edits.
import type {
  File,
  Identifier,
  JSXOpeningElement,
  LVal,
  MemberExpression,
  Node,
  ObjectExpression,
} from '@babel/types'
import { inventoryFinding, PREVIOUS_ENGINE, type Finding } from './data'
import type { FileReport, ImportEditor } from './imports'
import { lineAt, nameOfKey, walk } from './source'

/** The property of an object written with a plain name. */
function findProperty(
  properties: ObjectExpression['properties'],
  name: string
): ObjectExpression['properties'][number] | undefined {
  return properties.find(
    (property) =>
      property.type === 'ObjectProperty' &&
      property.key.type === 'Identifier' &&
      property.key.name === name
  )
}

const EXTRACTORS = new Set([
  'extractCritical',
  'extractCriticalToChunks',
  'renderStylesToString',
  'constructStyleTagsFromChunks',
])
const THEME_SCALES = new Set([
  'space',
  'fontSizes',
  'radii',
  'lineHeights',
  'sizes',
  'borderWidths',
])
const lineOfOffset = (text: string, node: Node) => lineAt(text, node.start!)
/** What the value of a 2.x `keyframes` call had, and the string it gives now has not. */
const ANIMATION_MEMBERS = new Set(['name', 'styles', 'anim'])

/**
 * The components whose `data-*` moved from the box around the control to the control itself (CMP-011):
 * the element each one's attributes reach now. A `Tabs` moved its `id` too; a `Select` moved them only
 * with `native`.
 */
const MAIN_ELEMENTS: Record<string, string> = {
  Checkbox: 'its `<input>`',
  Switch: 'its `<input>`',
  Radio: 'its `<input>`',
  TextInput: 'its `<input>` or `<textarea>`',
  NumberInput: 'its `<input>`',
  RangeInput: "its first thumb's `<input>`",
  NativeSelect: 'its `<select>`',
  Select: 'its `<select>`',
  Autocomplete: 'its combobox `<input>`',
  Chip: 'its body',
  Snackbar: 'its `role="status"` box',
  ScrollArea: 'its viewport',
  FabMenu: 'its button',
  Menu: 'its `role="menu"` list',
  ContextMenu: 'its `role="menu"` list',
  Tabs: 'its `role="tablist"`',
  AccordionSummary: 'its `<button>`',
}

/** Whether a node is a reference to the local name `name` or to a member chain from it. */
function rootName(node: Node): string | undefined {
  let head = node
  while (head.type === 'MemberExpression') head = head.object
  return head.type === 'Identifier' ? head.name : undefined
}

/** The name a call, a member or a tag starts with: `styled` of `styled('div')<P>(...)`. */
function headName(node: Node): string | undefined {
  let head = node
  while (
    head.type === 'MemberExpression' ||
    head.type === 'CallExpression' ||
    head.type === 'TaggedTemplateExpression'
  ) {
    if (head.type === 'MemberExpression') head = head.object
    else head = head.type === 'CallExpression' ? head.callee : head.tag
  }
  return head.type === 'Identifier' ? head.name : undefined
}

const isFunction = (node: Node) =>
  node.type === 'ArrowFunctionExpression' ||
  node.type === 'FunctionExpression' ||
  node.type === 'FunctionDeclaration'

/** Whether a parameter or a declared pattern binds `theme`: `theme`, `{ theme }`, `theme = x`. */
function bindsTheme(pattern: LVal | Node): boolean {
  if (pattern.type === 'Identifier') return pattern.name === 'theme'
  if (pattern.type === 'AssignmentPattern') return bindsTheme(pattern.left)
  return (
    pattern.type === 'ObjectPattern' &&
    pattern.properties.some(
      (property) => property.type === 'ObjectProperty' && bindsTheme(property.value)
    )
  )
}

/** Whether a function's own statements declare `theme`, as `const theme = useTheme()` does. */
const declaresTheme = (body: Node) =>
  body.type === 'BlockStatement' &&
  body.body.some(
    (statement) =>
      statement.type === 'VariableDeclaration' &&
      statement.declarations.some((declarator) => bindsTheme(declarator.id))
  )

/** The props whose function is a style function: the 2.x `css` prop, and `styles` of `Global`. */
const STYLE_PROPS = new Set(['css', 'styles'])

export function detectInSource(
  text: string,
  ast: File,
  imports: ImportEditor,
  /** What the step edited, which is not reported. */
  handled: ReadonlySet<Node> = new Set()
): FileReport[] {
  const reports: FileReport[] = []
  const add = (node: Node, found: Finding) => {
    if (!handled.has(node)) reports.push({ line: lineOfOffset(text, node), ...found })
  }
  const local = (imported: string) =>
    [...imports.locals].find(([, name]) => name.imported === imported)?.[0]
  // What a style function is made with: the names of the 2.x imports, and the names themselves.
  const makers = new Set(
    ['styled', 'css', 'keyframes', 'StyleSheet'].flatMap((name) => [name, local(name) ?? name])
  )
  const css = local('css')
  const keyframes = local('keyframes')
  const withTheme = local('withTheme')
  // `withStyles` is not exported any more, so its import is not one of `locals`: read it where it is written.
  const withStyles = ast.program.body
    .flatMap((statement) => (statement.type === 'ImportDeclaration' ? statement.specifiers : []))
    .find(
      (spec) =>
        spec.type === 'ImportSpecifier' && (spec.imported as { name: string }).name === 'withStyles'
    )?.local.name
  const styled = local('styled')
  // The names a `keyframes` call is bound to, and the members read of a name: a member of one is
  // undefined now, since `keyframes` gives the animation's name, a string.
  const animations = new Set<string>()
  const memberReads: MemberExpression[] = []
  const isKeyframes = (node: Node | null | undefined) =>
    keyframes !== undefined &&
    ((node?.type === 'CallExpression' &&
      node.callee.type === 'Identifier' &&
      node.callee.name === keyframes) ||
      (node?.type === 'TaggedTemplateExpression' &&
        node.tag.type === 'Identifier' &&
        node.tag.name === keyframes))

  walk(ast.program, (node, ancestors) => {
    switch (node.type) {
      case 'VariableDeclarator':
        if (node.id.type === 'Identifier' && isKeyframes(node.init)) animations.add(node.id.name)
        break
      case 'MemberExpression':
        if (
          !node.computed &&
          node.object.type === 'Identifier' &&
          node.property.type === 'Identifier' &&
          ANIMATION_MEMBERS.has(node.property.name)
        )
          memberReads.push(node)
        break
      case 'ImportDeclaration':
        readPreviousEngineImport(
          node.source.value,
          node,
          node.specifiers.map((spec) =>
            spec.type === 'ImportSpecifier' ? (spec.imported as { name: string }).name : 'default'
          ),
          add
        )
        return false
      case 'CallExpression':
        readCall(node)
        break
      case 'TaggedTemplateExpression':
        if (node.tag.type === 'Identifier' && node.tag.name === css)
          add(node, inventoryFinding('STY-002'))
        break
      case 'JSXOpeningElement':
        readElement(node)
        break
      case 'TemplateLiteral':
        readTemplate(node, ancestors)
        break
      case 'BinaryExpression':
        if (
          ['*', '/', '+', '-'].includes(node.operator) &&
          [node.left, node.right].some(isThemeScale) &&
          isStyleTheme([...ancestors, node])
        ) {
          add(node, inventoryFinding('STY-012'))
        }
        break
      default:
    }
  })
  for (const read of memberReads) {
    const { name } = read.object as Identifier
    const member = `${name}.${(read.property as Identifier).name}`
    if (animations.has(name))
      add(read, inventoryFinding('STY-003', `\`${member}\` is undefined now.`))
  }

  function readCall(node: Extract<Node, { type: 'CallExpression' }>): void {
    const { callee } = node
    if (callee.type === 'Identifier') {
      readNamedCall(node, callee.name)
    } else if (
      callee.type === 'MemberExpression' &&
      !callee.computed &&
      callee.property.type === 'Identifier'
    ) {
      readMemberCall(node, callee.property.name)
    } else if (
      callee.type === 'CallExpression' &&
      callee.callee.type === 'Identifier' &&
      callee.callee.name === styled
    ) {
      readStyledRoot(node, callee)
    }
  }

  /** A call of a name: `css(...)`, `withTheme(...)`, `createCache(...)`, `require('...')`. */
  function readNamedCall(node: Extract<Node, { type: 'CallExpression' }>, name: string): void {
    if (name === css) add(node, inventoryFinding('STY-002'))
    if (name === withTheme) add(node, inventoryFinding('CMP-001'))
    if (name === withStyles) add(node, inventoryFinding('CMP-007'))
    if (name === 'useServerInsertedHTML') add(node, inventoryFinding('STY-007'))
    if (name === 'createCache') readCreateCache(node)
    if (EXTRACTORS.has(name)) add(node, inventoryFinding('STY-008'))
    if (name === 'require' && node.arguments[0]?.type === 'StringLiteral') {
      readPreviousEngineImport(node.arguments[0].value, node, [], add)
    }
  }

  /** A call of a member: `styled.div.withComponent(...)`, `cache.extractCritical(...)`. */
  function readMemberCall(node: Extract<Node, { type: 'CallExpression' }>, name: string): void {
    if (name === 'withComponent') add(node, inventoryFinding('STY-001'))
    if (EXTRACTORS.has(name)) add(node, inventoryFinding('STY-008'))
  }

  /** `styled('div')<{ isOpen: boolean }>(...)` with props of its own and no `shouldForwardProp`. */
  function readStyledRoot(
    node: Extract<Node, { type: 'CallExpression' }>,
    root: Extract<Node, { type: 'CallExpression' }>
  ): void {
    const [tag, options] = root.arguments
    const isDom = tag?.type === 'StringLiteral'
    const hasProps = (node.typeArguments?.params.length ?? 0) > 0
    const hasFilter =
      options?.type === 'ObjectExpression' &&
      options.properties.some(
        (property) =>
          property.type === 'ObjectProperty' &&
          property.key.type === 'Identifier' &&
          property.key.name === 'shouldForwardProp'
      )
    if (isDom && hasProps && !hasFilter) add(node, inventoryFinding('STY-005'))
  }

  function readCreateCache(node: Extract<Node, { type: 'CallExpression' }>): void {
    add(node, inventoryFinding('STY-009'))
    const [options] = node.arguments
    if (options?.type !== 'ObjectExpression') return
    for (const property of options.properties) {
      if (
        property.type === 'ObjectProperty' &&
        property.key.type === 'Identifier' &&
        property.key.name === 'nonce'
      ) {
        add(property, inventoryFinding('STY-010'))
      }
    }
  }

  function readElement(node: Extract<Node, { type: 'JSXOpeningElement' }>): void {
    if (node.name.type === 'JSXIdentifier') {
      const tag = imports.locals.get(node.name.name)
      if (tag?.imported === 'LayoutProvider' || tag?.imported === 'Portal') {
        add(node, inventoryFinding(tag.imported === 'Portal' ? 'OUT-005' : 'OUT-004'))
      }
      if (node.name.name === 'StylesConsumer') add(node, inventoryFinding('EXP-005'))
      if (tag && Object.hasOwn(MAIN_ELEMENTS, tag.imported)) readMovedAttributes(node, tag.imported)
    }
    for (const attribute of node.attributes) readSlotProps(attribute)
  }

  /** `<Checkbox data-testid="terms" />`: the attribute is on the control now, not on the box around it. */
  function readMovedAttributes(node: JSXOpeningElement, component: string): void {
    const names = node.attributes.flatMap((attribute) =>
      attribute.type === 'JSXAttribute' && attribute.name.type === 'JSXIdentifier'
        ? [{ attribute, name: attribute.name.name }]
        : []
    )
    if (component === 'Select' && !names.some(({ name }) => name === 'native')) return
    for (const { attribute, name } of names) {
      if (name.startsWith('data-') || (component === 'Tabs' && name === 'id')) {
        add(
          attribute,
          inventoryFinding(
            'CMP-011',
            `\`${name}\` of ${component} is on ${MAIN_ELEMENTS[component]} now.`
          )
        )
      }
    }
  }

  /** `slotProps={{ arrow: { style } }}`: the arrow's `style` is not a slot prop any more. */
  function readSlotProps(attribute: JSXOpeningElement['attributes'][number]): void {
    if (attribute.type !== 'JSXAttribute' || attribute.name.name !== 'slotProps') return
    if (
      attribute.value?.type !== 'JSXExpressionContainer' ||
      attribute.value.expression.type !== 'ObjectExpression'
    )
      return
    const arrow = findProperty(attribute.value.expression.properties, 'arrow')
    if (arrow?.type !== 'ObjectProperty' || arrow.value.type !== 'ObjectExpression') return
    const style = findProperty(arrow.value.properties, 'style')
    if (style) add(style, inventoryFinding('CMP-005'))
  }

  /** `${theme.palette.primary.main}33`, `-${theme.space[2]}` and `${theme.fontSizes[2]}px`. */
  function readTemplate(
    node: Extract<Node, { type: 'TemplateLiteral' }>,
    ancestors: readonly Node[]
  ): void {
    node.expressions.forEach((expression, index) => {
      // `${({ theme }) => theme.palette.primary.main}33`: the value of a style function.
      const isArrow =
        expression.type === 'ArrowFunctionExpression' && expression.body.type !== 'BlockStatement'
      const value = isArrow ? expression.body : expression
      if (rootName(value) !== 'theme') return
      if (!isStyleTheme(isArrow ? [...ancestors, node, expression] : [...ancestors, node])) return
      const before = node.quasis[index].value.raw
      const after = node.quasis[index + 1].value.raw
      if (before.endsWith('-') || /^(?:[0-9a-fA-F]{2}\b|px|rem|em|%)/.test(after))
        add(expression, inventoryFinding('STY-012'))
    })
  }

  /**
   * Whether `theme` at the end of `chain` (the nodes from the program down) is the parameter of a
   * style function, which holds CSS variables, and not a `theme` of `useTheme()`, which holds values.
   */
  function isStyleTheme(chain: readonly Node[]): boolean {
    for (let index = chain.length - 1; index > 0; index -= 1) {
      const node = chain[index]
      if (!isFunction(node)) continue
      const { params, body } = node as Extract<Node, { type: 'ArrowFunctionExpression' }>
      if (params.some(bindsTheme)) return isStyleFunction(node, chain[index - 1], chain[index - 2])
      if (declaresTheme(body)) return false
    }
    return false
  }

  /** A function the styling system calls with the theme: given to `styled`, `css`, a sheet, a style prop. */
  function isStyleFunction(node: Node, parent: Node, grandparent: Node): boolean {
    switch (parent.type) {
      case 'TemplateLiteral':
        return (
          grandparent.type === 'TaggedTemplateExpression' &&
          makers.has(headName(grandparent.tag) ?? '')
        )
      case 'CallExpression':
        return parent.arguments.includes(node as never) && makers.has(headName(parent.callee) ?? '')
      case 'ObjectProperty':
        return nameOfKey(parent.key) === 'getStyles'
      case 'JSXExpressionContainer':
        return grandparent.type === 'JSXAttribute' && STYLE_PROPS.has(`${grandparent.name.name}`)
      default:
        return false
    }
  }

  return reports
}

/** Whether a node is `theme.<scale>`, or a member chain that starts there. */
function isThemeScale(node: Node): boolean {
  let head = node
  while (head.type === 'MemberExpression') {
    const parent = head
    head = head.object
    if (head.type === 'Identifier' && head.name === 'theme') {
      return parent.property.type === 'Identifier' && THEME_SCALES.has(parent.property.name)
    }
  }
  return false
}

function readPreviousEngineImport(
  specifier: string,
  node: Node,
  names: string[],
  add: (node: Node, found: Finding) => void
): void {
  if (!specifier.startsWith(PREVIOUS_ENGINE.scope)) return
  if (specifier.startsWith(PREVIOUS_ENGINE.server)) {
    add(node, inventoryFinding('STY-008'))
    return
  }
  const replacements = names.map((name) => {
    const label = name === 'default' ? 'the default import' : name
    const replacement = PREVIOUS_ENGINE.replacements[name]
    return replacement ? `${label} is ${replacement}` : `${label} has none`
  })
  const { code, message } = inventoryFinding('IMP-OLD-ENGINE')
  const list = replacements.length > 0 ? ` For this import: ${replacements.join('; ')}.` : ''
  add(node, { code, message: `${message}${list}` })
}

/**
 * Whether a setting found at `offset` of a line is in a `//` or `#` comment, so it is off (a `//`
 * after `:` is a URL's). The `@jsxImportSource` pragma is read from a comment, so it is never off.
 */
function isCommentedOut(line: string, offset: number): boolean {
  if (line.startsWith('@jsxImportSource', offset)) return false
  const before = line.slice(0, offset)
  return /^\s*#/.test(before) || /(?:^|[^:])\/\//.test(before)
}

/** The lines of a source file that read what the previous engine rendered, and the settings it needed. */
export function detectInText(text: string): FileReport[] {
  const reports: FileReport[] = []
  text.split('\n').forEach((line, index) => {
    if (PREVIOUS_ENGINE.output.test(line))
      reports.push({ line: index + 1, ...inventoryFinding('STY-011') })
    const setting = PREVIOUS_ENGINE.settings.exec(line)
    if (setting && !isCommentedOut(line, setting.index)) {
      reports.push({ line: index + 1, ...inventoryFinding('DEP-009') })
    }
  })
  return reports
}
