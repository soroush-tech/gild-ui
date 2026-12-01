// The theme an app starts in, when its source says so. A 2.x app had no default theme: a provider
// rendered the one it was given, and the app's own state chose it - `useState(true)` for a dark
// switch, `useState('dark')` for a mode. The step reads that state's first value, where the
// provider's `theme` is chosen from it in one of the shapes below, so the setup module configures the
// theme the app really starts in; anything else is left to the person (SET-003).
//
//   <ThemeProvider theme={isDark ? dark : light}>        const [isDark] = useState(true)
//   <ThemeProvider theme={!isDark ? light : dark}>
//   <ThemeProvider theme={mode === 'dark' ? dark : light}>   const [mode] = useState('dark')
//   <ThemeProvider theme={themes[mode]}>                  const [mode] = useState('dark')
import type { Expression, File, Node } from '@babel/types'
import { walk } from './source'

type Initial = boolean | string

/** The first value of each `const [name] = useState(<literal>)` of the file. */
function readStates(ast: File): Map<string, Initial> {
  const states = new Map<string, Initial>()
  walk(ast.program, (node) => {
    if (node.type !== 'VariableDeclarator') return
    const { id, init } = node
    if (
      id.type !== 'ArrayPattern' ||
      id.elements[0]?.type !== 'Identifier' ||
      init?.type !== 'CallExpression' ||
      init.callee.type !== 'Identifier' ||
      init.callee.name !== 'useState'
    )
      return
    const [first] = init.arguments
    if (first?.type === 'BooleanLiteral' || first?.type === 'StringLiteral') {
      states.set(id.elements[0].name, first.value)
    }
  })
  return states
}

/** Whether the test holds at the first render, or `undefined` when it does not read a known state. */
function evaluate(test: Expression, states: Map<string, Initial>): boolean | undefined {
  if (test.type === 'Identifier') {
    const value = states.get(test.name)
    return typeof value === 'boolean' ? value : undefined
  }
  if (test.type === 'UnaryExpression' && test.operator === '!') {
    const inner = evaluate(test.argument, states)
    if (inner === undefined) return undefined
    return !inner
  }
  if (
    test.type === 'BinaryExpression' &&
    (test.operator === '===' || test.operator === '==') &&
    test.left.type === 'Identifier' &&
    test.right.type === 'StringLiteral'
  ) {
    const value = states.get(test.left.name)
    return typeof value === 'string' ? value === test.right.value : undefined
  }
  return undefined
}

const nameOf = (node: Node): string | undefined =>
  node.type === 'Identifier' ? node.name : undefined

/** The name of the theme a provider's `theme` expression gives at the first render. */
function chosen(expression: Node, states: Map<string, Initial>): string | undefined {
  if (expression.type === 'ConditionalExpression') {
    const holds = evaluate(expression.test, states)
    if (holds === undefined) return undefined
    return nameOf(holds ? expression.consequent : expression.alternate)
  }
  if (
    expression.type === 'MemberExpression' &&
    expression.computed &&
    expression.property.type === 'Identifier'
  ) {
    const value = states.get(expression.property.name)
    return typeof value === 'string' ? value : undefined
  }
  return undefined
}

/** The theme the file's `ThemeProvider` starts in, by the name of its key, or `undefined`. */
export function readStartTheme(ast: File): string | undefined {
  const states = readStates(ast)
  if (states.size === 0) return undefined
  let start: string | undefined
  walk(ast.program, (node) => {
    if (start !== undefined || node.type !== 'JSXOpeningElement') return
    if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'ThemeProvider') return
    for (const attribute of node.attributes) {
      if (
        attribute.type === 'JSXAttribute' &&
        attribute.name.name === 'theme' &&
        attribute.value?.type === 'JSXExpressionContainer'
      ) {
        start = chosen(attribute.value.expression, states)
      }
    }
  })
  return start
}
