// `alpha` of `@soroush.tech/design-system/utils` appends a hex pair to a colour, and goes to the core
// as it is. In a style function the theme holds references to CSS variables now, and a pair glued
// to one is not a colour: there the call is the styling system's `alpha`, which writes `color-mix`.
// Anywhere else (`useTheme()`, a palette) the colour is a value, and the hex helper stays.
import type { CallExpression, File, Node } from '@babel/types'
import { walk } from './source'

export const OLD_UTILS = '@soroush.tech/design-system/utils'
/** The entry of `@gild-ui/react` that has the styling system's `alpha`. */
export const STYLE_ALPHA_MODULE = '@gild-ui/react/css'

/** How a file uses one local name of the old `alpha`. */
export interface AlphaUse {
  /** The calls whose colour comes from the theme a style function was given. */
  style: CallExpression[]
  /** Every other use of the name: a call on a plain value, or the name passed around. */
  others: number
}

type Scope = Node & { params: Node[] }

const isScope = (node: Node): node is Scope =>
  node.type === 'ArrowFunctionExpression' ||
  node.type === 'FunctionExpression' ||
  node.type === 'FunctionDeclaration' ||
  node.type === 'ObjectMethod' ||
  node.type === 'ClassMethod'

/** Whether a parameter binds `theme` to `name`: `theme`, `{ theme }`, `{ theme: t = x }`. */
function bindsTheme(param: Node, name: string): boolean {
  if (param.type === 'Identifier') return param.name === 'theme' && name === 'theme'
  if (param.type !== 'ObjectPattern') return false
  return param.properties.some((property) => {
    if (property.type !== 'ObjectProperty' || property.key.type !== 'Identifier') return false
    if (property.key.name !== 'theme') return false
    const { value } = property
    const bound = value.type === 'AssignmentPattern' ? value.left : value
    return bound.type === 'Identifier' && bound.name === name
  })
}

/** The identifier a colour expression starts from: `theme` in `theme.palette.primary.main`. */
function headOf(node: Node): string | undefined {
  let head = node
  while (head.type === 'MemberExpression') head = head.object
  return head.type === 'Identifier' ? head.name : undefined
}

/** Whether the colour of a call comes from the `theme` a function around the call was given. */
function readsStyleTheme(call: CallExpression, ancestors: readonly Node[]): boolean {
  const [colour] = call.arguments
  const head = colour && headOf(colour)
  return (
    head !== undefined &&
    ancestors.some(
      (scope) => isScope(scope) && scope.params.some((param) => bindsTheme(param, head))
    )
  )
}

/** The uses of each local name the file gives the old `alpha`, from its calls and their scopes. */
export function readAlphaUses(ast: File): Map<string, AlphaUse> {
  const uses = new Map<string, AlphaUse>()
  for (const statement of ast.program.body) {
    if (statement.type !== 'ImportDeclaration' || statement.source.value !== OLD_UTILS) continue
    for (const spec of statement.specifiers) {
      const imported = spec.type === 'ImportSpecifier' ? spec.imported : undefined
      const name = imported?.type === 'Identifier' ? imported.name : imported?.value
      if (name === 'alpha') uses.set(spec.local.name, { style: [], others: 0 })
    }
  }
  if (uses.size === 0) return uses
  const styleCallees = new Set<Node>()
  walk(ast.program, (node, ancestors) => {
    if (node.type === 'ImportDeclaration') return false
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
      const use = uses.get(node.callee.name)
      if (use && readsStyleTheme(node, ancestors)) {
        use.style.push(node)
        styleCallees.add(node.callee)
      }
    } else if (node.type === 'Identifier' && uses.has(node.name) && !styleCallees.has(node)) {
      const parent = ancestors.at(-1)!
      const isName =
        (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) ||
        (parent.type === 'ObjectProperty' && parent.key === node && !parent.computed)
      if (!isName) uses.get(node.name)!.others += 1
    }
  })
  return uses
}
