// The theme. `createTheme` takes tokens only now, and the looks of the components go to the second
// argument of `defineThemes`. When every theme of a file shares one `components` object, and the
// file collects its themes in one place, the move is made; any other shape is reported. The
// `Theme['components']` type is `ThemeComponents`, and the declarations a theme module augments
// are checked for what no longer exists.
import type {
  CallExpression,
  File,
  Identifier,
  ImportDeclaration,
  ImportSpecifier,
  Node,
  ObjectExpression,
  ObjectProperty,
  Statement,
  TSModuleBlock,
  TSModuleDeclaration,
  TSTypeAnnotation,
  VariableDeclarator,
} from '@babel/types'
import { CORE, inventoryFinding, REACT, type Finding } from './data'
import { lineBreakLength, type FileReport, type ImportEditor } from './imports'
import type { Names } from './names'
import { lineAt, nameOfKey, walk, type Edit } from './source'

type Range = [number, number]

/** The core's theme entry: where `Theme`, `createTheme` and `defineThemes` are imported from. */
const THEME = `${CORE}/theme`

interface ThemeCall {
  call: CallExpression
  object: ObjectExpression
  components: ObjectProperty | undefined
  ancestors: readonly Node[]
}

const isBlank = (text: string) => /^[ \t]*$/.test(text)

/** The themes a file collects in `defineThemes`: the name it exports them as, and the one the app starts in. */
export interface CollectedThemes {
  /** The name the file exports: the object of themes, or the one theme. */
  binding: string
  /** The key of the first theme (the binding itself for one theme). */
  first: string
  /** The key of every theme. */
  keys: string[]
  /** An app of one theme: the binding is the theme, not an object of themes. */
  isSingle: boolean
}

export class ThemeMigrator {
  readonly edits: Edit[] = []
  readonly reports: FileReport[] = []
  /** Set once the file's themes are collected: what the app's `setup` module imports and configures with. */
  collected: CollectedThemes | undefined
  /** What the step takes out of the text, so an import that only served it can go. */
  private readonly removed: Range[] = []
  /** The name of a `defineThemes` result the file exported before the step. */
  private defined: string | undefined

  constructor(
    private readonly text: string,
    private readonly ast: File,
    private readonly imports: ImportEditor,
    private readonly names: Names,
    /** Whether this file holds every `createTheme` call of the app: its one theme is then the app's. */
    private readonly isOnlyThemeFile: boolean
  ) {
    this.readCreateTheme()
    this.readDefinedThemes()
    this.readAnnotations()
    this.readThemeComponentsType()
    this.readAugmentations()
  }

  /**
   * The name the file exports its `defineThemes` result as, the themes an app registers (THM-006):
   * the one the step collects them in, or one the file exported already.
   */
  get registrable(): string | undefined {
    return this.collected && !this.collected.isSingle ? this.collected.binding : this.defined
  }

  /** `export const themes = defineThemes(...)`, written before the step. */
  private readDefinedThemes(): void {
    const builders = this.localsOf('defineThemes')
    for (const statement of this.ast.program.body) {
      if (statement.type !== 'ExportNamedDeclaration') continue
      if (statement.declaration?.type !== 'VariableDeclaration') continue
      for (const { id, init } of statement.declaration.declarations) {
        if (
          id.type === 'Identifier' &&
          init?.type === 'CallExpression' &&
          init.callee.type === 'Identifier' &&
          builders.has(init.callee.name)
        )
          this.defined ??= id.name
      }
    }
  }

  private report(node: Node, found: Finding): void {
    this.reports.push({ line: lineAt(this.text, node.start!), ...found })
  }

  private localOf(imported: string): string | undefined {
    return [...this.imports.locals].find(([, name]) => name.imported === imported)?.[0]
  }

  /**
   * Every local name of `imported` of the core theme: imported from an old path the step moves
   * there, or from the core theme itself.
   */
  private localsOf(imported: string): Set<string> {
    const locals = new Set<string>()
    for (const [local, name] of this.imports.locals) {
      if (name.imported === imported && name.to === THEME) locals.add(local)
    }
    for (const { spec } of this.ownImportsOf(imported)) locals.add(spec.local.name)
    return locals
  }

  /** The specifiers of `imported` in the file's own imports of the core theme, with their statements. */
  private ownImportsOf(imported: string) {
    const found: { statement: ImportDeclaration; spec: ImportSpecifier }[] = []
    for (const statement of this.ast.program.body) {
      if (statement.type !== 'ImportDeclaration' || statement.source.value !== THEME) continue
      for (const spec of statement.specifiers) {
        if (spec.type === 'ImportSpecifier' && nameOfKey(spec.imported) === imported) {
          found.push({ statement, spec })
        }
      }
    }
    return found
  }

  // --- createTheme ---------------------------------------------------------------------------

  private readCreateTheme(): void {
    const createTheme = this.localOf('createTheme')
    if (!createTheme) return
    const calls: ThemeCall[] = []
    walk(this.ast.program, (node, ancestors) => {
      if (
        node.type !== 'CallExpression' ||
        node.callee.type !== 'Identifier' ||
        node.callee.name !== createTheme
      )
        return
      const object = node.arguments.find((argument) => argument.type === 'ObjectExpression')
      if (object?.type !== 'ObjectExpression') return
      const components = object.properties.find(
        (property): property is ObjectProperty =>
          property.type === 'ObjectProperty' && nameOfKey(property.key) === 'components'
      )
      calls.push({ call: node, object, components, ancestors })
    })
    if (calls.length === 0) return
    const moved = this.moveComponents(calls)
    // Themes the step does not collect in `defineThemes` are registered by hand (`index.ts` drops
    // the item when another file's themes are registered).
    if (!moved) this.report(calls[0].call, inventoryFinding('THM-006'))
    if (!moved) this.collectSingleTheme(calls)
    for (const { object, components } of calls) {
      if (components && !moved) this.report(components, inventoryFinding('THM-001'))
      this.readElements(object)
    }
  }

  /** `element:` of a typography variant is a tag name now, a string. */
  private readElements(object: ObjectExpression): void {
    walk(object, (node) => {
      if (
        node.type === 'ObjectProperty' &&
        !node.computed &&
        node.key.type === 'Identifier' &&
        node.key.name === 'element' &&
        node.value.type !== 'StringLiteral'
      ) {
        this.report(node, inventoryFinding('CMP-003'))
      }
    })
  }

  // --- `: Theme` on a theme ------------------------------------------------------------------

  /**
   * `Theme` is the app's registered theme now, the type of the themes the app registers: a theme
   * annotated with it reads the type it gives, a cycle once the themes are registered. The
   * annotation goes from each value built as a theme (`createTheme(...)`, `defineThemes(...)`, an
   * object literal), as `: Theme`, `: Record<K, Theme>` or `satisfies` either; a parameter typed
   * `Theme`, and a `Theme` of another module, stay.
   */
  private readAnnotations(): void {
    const themes = this.localsOf('Theme')
    if (themes.size === 0) return
    const builders = new Set([...this.localsOf('createTheme'), ...this.localsOf('defineThemes')])
    const isBuiltAsTheme = (node: Node | null | undefined) =>
      node?.type === 'ObjectExpression' ||
      (node?.type === 'CallExpression' &&
        node.callee.type === 'Identifier' &&
        builders.has(node.callee.name))
    walk(this.ast.program, (node) => {
      if (node.type === 'VariableDeclarator') {
        const { id, init } = node
        const annotation = id.type === 'Identifier' ? id.typeAnnotation : undefined
        if (
          annotation?.type === 'TSTypeAnnotation' &&
          isThemeType(annotation.typeAnnotation, themes) &&
          isBuiltAsTheme(init)
        ) {
          this.removeType(annotation.start!, annotation.end!)
        }
      } else if (
        node.type === 'TSSatisfiesExpression' &&
        isThemeType(node.typeAnnotation, themes) &&
        isBuiltAsTheme(node.expression)
      ) {
        // From the end of the value - a `)` that closes it stays - to the end of the type.
        let start = this.text.lastIndexOf('satisfies', node.typeAnnotation.start!)
        while (/\s/.test(this.text[start - 1])) start -= 1
        this.removeType(start, node.end!)
      }
    })
  }

  private removeType(start: number, end: number): void {
    // The move into `defineThemes` took it off already, with the text around it.
    if (this.edits.some((edit) => edit.start < end && start < edit.end)) return
    this.edits.push({ start, end, text: '' })
    this.removed.push([start, end])
  }

  /** The themes of the file become the first argument of `defineThemes`, when its shape is known. */
  private moveComponents(calls: ThemeCall[]): boolean {
    const withComponents = calls.filter((item) => item.components)
    if (withComponents.length > 0 && withComponents.length !== calls.length) return false
    // Themes with no `components` get an empty one: `defineThemes` is what the app registers.
    let shared = '{}'
    if (withComponents.length > 0) {
      const values = new Set(
        withComponents.map(({ components }) =>
          components!.value.type === 'Identifier' ? components!.value.name : undefined
        )
      )
      const [name] = values
      if (values.size !== 1 || !name || !this.isDeclaredAtTopLevel(name)) return false
      shared = name
    }
    const shape = this.readThemesObject(calls)
    if (!shape) return false
    for (const { components, object } of withComponents) this.removeProperty(components!, object)
    this.imports.addImport(THEME, 'defineThemes')
    this.edits.push(...shape(shared))
    return true
  }

  private isDeclaredAtTopLevel(name: string): boolean {
    return this.ast.program.body.some((statement) => {
      const declaration =
        statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
      if (declaration?.type === 'VariableDeclaration') {
        return declaration.declarations.some(
          (item) => item.id.type === 'Identifier' && item.id.name === name
        )
      }
      return (
        statement.type === 'ImportDeclaration' &&
        statement.specifiers.some((item) => item.local.name === name)
      )
    })
  }

  /**
   * How the file collects its themes, as the edits for it once the shared `components` is known:
   * an object of `createTheme` calls that is a top-level `const`, or top-level `const`s that a
   * `const themes = { light, dark }` collects.
   */
  private readThemesObject(calls: ThemeCall[]): ((components: string) => Edit[]) | undefined {
    const parents = calls.map(({ ancestors }) => ancestors.at(-1)!)
    if (parents.every((parent) => parent.type === 'ObjectProperty')) {
      const holder = calls[0].ancestors.at(-2)!
      const isOneObject = calls.every(({ ancestors }) => ancestors.at(-2) === holder)
      if (
        isOneObject &&
        holder.type === 'ObjectExpression' &&
        holder.properties.length === calls.length &&
        this.isTopLevelConst(calls[0].ancestors.at(-3)!)
      ) {
        const declarator = calls[0].ancestors.at(-3)! as VariableDeclarator
        const [first] = holder.properties as ObjectProperty[]
        return (components) => {
          const edits = [
            { start: holder.start!, end: holder.start!, text: 'defineThemes(' },
            { start: holder.end!, end: holder.end!, text: `, ${components})` },
          ]
          const statement = this.ast.program.body.find(
            (item) => item.start! <= declarator.start! && declarator.end! <= item.end!
          )!
          // The app's `setup` module imports the themes by this name, so the file exports it.
          if (statement.type !== 'ExportNamedDeclaration') {
            edits.push({ start: statement.start!, end: statement.start!, text: 'export ' })
          }
          this.collected = {
            binding: (declarator.id as Identifier).name,
            first: nameOfKey(first.key)!,
            keys: (holder.properties as ObjectProperty[]).map((item) => nameOfKey(item.key)!),
            isSingle: false,
          }
          // `const themes: Record<string, Theme> = ...` is the same cycle as a theme annotated
          // with `Theme`: the registered type is the result of `defineThemes`, with no annotation.
          const { id } = declarator as VariableDeclarator
          if (id.type === 'Identifier' && id.typeAnnotation) {
            edits.push({ start: id.typeAnnotation.start!, end: id.typeAnnotation.end!, text: '' })
            this.removed.push([id.typeAnnotation.start!, id.typeAnnotation.end!])
          }
          return edits
        }
      }
      return undefined
    }
    return this.readCollectedThemes(calls) ?? this.readSingleTheme(calls)
  }

  /**
   * An app of one theme: the only `createTheme` call is the whole value of a top-level `const`. It
   * goes into `defineThemes` under a key named after the const (`editorTheme` -> `editor`), and the
   * const stays, read from the themes, so what imports it keeps working.
   */
  private readSingleTheme(calls: ThemeCall[]): ((components: string) => Edit[]) | undefined {
    if (calls.length !== 1 || !this.isOnlyThemeFile) return undefined
    const [{ call, ancestors }] = calls
    const [declaration, declarator] = ancestors.slice(-2)
    if (
      declarator.type !== 'VariableDeclarator' ||
      declarator.init !== call ||
      declarator.id.type !== 'Identifier' ||
      declaration.type !== 'VariableDeclaration' ||
      declaration.kind !== 'const' ||
      declaration.declarations.length !== 1 ||
      !this.isTopLevelConst(declarator)
    )
      return undefined
    const { id } = declarator
    const statement = this.ast.program.body.find(
      (item) => item.start! <= declarator.start! && declarator.end! <= item.end!
    )!
    return (components) => {
      const binding = this.names.claim('themes')
      const key = id.name.replace(/Theme$/, '') || id.name
      const semi = this.text[statement.end! - 1] === ';' ? ';' : ''
      const exported = statement.type === 'ExportNamedDeclaration' ? 'export ' : ''
      // `: Theme` of the design system goes (THM-003); a type of the app's own stays on the const.
      const annotation = id.typeAnnotation as TSTypeAnnotation | null | undefined
      const isOurs = annotation && isThemeType(annotation.typeAnnotation, this.localsOf('Theme'))
      if (isOurs) this.removed.push([annotation.start!, annotation.end!])
      const type = annotation && !isOurs ? this.text.slice(annotation.start!, annotation.end!) : ''
      this.collected = { binding, first: key, keys: [key], isSingle: false }
      return [
        {
          start: statement.start!,
          end: call.start!,
          text: `export const ${binding} = defineThemes({ ${key}: `,
        },
        {
          start: call.end!,
          end: call.end!,
          text: ` }, ${components})${semi}\n\n${exported}const ${id.name}${type} = ${binding}.${key}`,
        },
      ]
    }
  }

  /**
   * An app of one theme: the only `createTheme` call is the value of a top-level `const`. The file
   * exports it (the app's `setup` module imports it by its name); nothing else about it changes.
   */
  private collectSingleTheme(calls: ThemeCall[]): void {
    if (calls.length !== 1) return
    const [{ call, ancestors }] = calls
    const declarator = ancestors.at(-1)!
    if (
      declarator.type !== 'VariableDeclarator' ||
      declarator.init !== call ||
      declarator.id.type !== 'Identifier' ||
      !this.isTopLevelConst(declarator)
    )
      return
    const statement = this.ast.program.body.find(
      (item) => item.start! <= declarator.start! && declarator.end! <= item.end!
    )!
    const { name } = declarator.id
    // `export { name }` somewhere in the file exports it already.
    const isListed = this.ast.program.body.some(
      (item) =>
        item.type === 'ExportNamedDeclaration' &&
        !item.source &&
        item.specifiers.some(
          (spec) =>
            spec.type === 'ExportSpecifier' &&
            spec.local.type === 'Identifier' &&
            spec.local.name === name
        )
    )
    if (statement.type !== 'ExportNamedDeclaration' && !isListed) {
      this.edits.push({ start: statement.start!, end: statement.start!, text: 'export ' })
    }
    this.collected = { binding: name, first: name, keys: [name], isSingle: true }
  }

  private isTopLevelConst(node: Node): boolean {
    return this.ast.program.body.some((statement) => {
      const declaration =
        statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
      return (
        declaration?.type === 'VariableDeclaration' &&
        (declaration.declarations as Node[]).includes(node)
      )
    })
  }

  private readCollectedThemes(calls: ThemeCall[]): ((components: string) => Edit[]) | undefined {
    // Each call is the whole value of a top-level `const light = createTheme(...)`.
    const declared = new Map<
      string,
      { statement: Node; id: Identifier; exported: boolean; call: CallExpression }
    >()
    for (const statement of this.ast.program.body) {
      const exported = statement.type === 'ExportNamedDeclaration'
      const declaration = exported ? statement.declaration : statement
      if (declaration?.type !== 'VariableDeclaration' || declaration.declarations.length !== 1)
        continue
      const [item] = declaration.declarations
      if (item.id.type === 'Identifier' && calls.some(({ call }) => call === item.init)) {
        declared.set(item.id.name, {
          statement,
          id: item.id,
          exported,
          call: item.init as CallExpression,
        })
      }
    }
    if (declared.size !== calls.length) return undefined
    const collected = this.findCollection(declared)
    if (!collected) return undefined
    const { statement: collection, collector, properties } = collected
    const first = collection.start!
    // A name read before the collection is declared would read it before it exists.
    const isEarlyUse = [...declared.keys()].some((name) => this.isReadBefore(name, first, declared))
    if (isEarlyUse) return undefined
    return (components) => {
      const edits: Edit[] = []
      const tokens = new Map<string, string>()
      for (const [name, { statement, id, call }] of declared) {
        const tokensName = this.names.claim(`${name}Theme`)
        tokens.set(name, tokensName)
        edits.push({ start: statement.start!, end: call.start!, text: `const ${tokensName} = ` })
        if (id.typeAnnotation) this.removed.push([id.typeAnnotation.start!, id.typeAnnotation.end!])
      }
      const pairs = properties.map(({ key, local }) => `${key}: ${tokens.get(local)}`).join(', ')
      // The app's `setup` module imports the themes by this name, so the file exports it.
      const head = `export const ${collector.name} = defineThemes(`
      const one = `${head}{ ${pairs} }, ${components})`
      const call = one.length <= 100 ? one : `${head}\n  { ${pairs} },\n  ${components}\n)`
      const names = (isExported: boolean) =>
        properties
          .filter(({ local }) => declared.get(local)!.exported === isExported)
          .map(({ key, local }) => (key === local ? key : `${key}: ${local}`))
      const destructures = [true, false]
        .map((isExported) => ({ isExported, items: names(isExported) }))
        .filter(({ items }) => items.length > 0)
        .map(
          ({ isExported, items }) =>
            `${isExported ? 'export ' : ''}const { ${items.join(', ')} } = ${collector.name}`
        )
      edits.push({
        start: collection.start!,
        end: collection.end!,
        text: [call, ...destructures].join('\n\n'),
      })
      this.collected = {
        binding: collector.name,
        first: properties[0].key,
        keys: properties.map(({ key }) => key),
        isSingle: false,
      }
      return edits
    }
  }

  /** The `const themes = { light, dark }` that gathers every theme the file declares, and nothing else. */
  private findCollection(declared: Map<string, unknown>):
    | {
        statement: Node
        collector: { name: string }
        properties: { key: string; local: string }[]
      }
    | undefined {
    for (const statement of this.ast.program.body) {
      const exported = statement.type === 'ExportNamedDeclaration'
      const declaration = exported ? statement.declaration : statement
      if (declaration?.type !== 'VariableDeclaration' || declaration.declarations.length !== 1)
        continue
      const [item] = declaration.declarations
      if (item.id.type !== 'Identifier' || item.init?.type !== 'ObjectExpression') continue
      const properties = item.init.properties.map((property) => {
        if (
          property.type !== 'ObjectProperty' ||
          property.computed ||
          property.value.type !== 'Identifier'
        )
          return undefined
        const key = nameOfKey(property.key)
        return key === undefined ? undefined : { key, local: property.value.name }
      })
      const known = properties.filter((property) => property !== undefined)
      if (
        known.length === properties.length &&
        known.length === declared.size &&
        known.every(({ local }) => declared.has(local))
      ) {
        return { statement, collector: { name: item.id.name }, properties: known }
      }
    }
    return undefined
  }

  private isReadBefore(name: string, offset: number, declared: Map<string, unknown>): boolean {
    let isRead = false
    walk(this.ast.program, (node, ancestors) => {
      if (node.type !== 'Identifier' || node.name !== name || node.start! >= offset) return
      const parent = ancestors.at(-1)!
      const isDeclaration = parent.type === 'VariableDeclarator' && parent.id === node
      const isKey =
        parent.type === 'ObjectProperty' &&
        parent.key === node &&
        !parent.computed &&
        !parent.shorthand
      if (!isDeclaration && !isKey && declared.has(name)) isRead = true
    })
    return isRead
  }

  /** Takes a property out of an object literal, with its comma and, when it has them alone, its lines. */
  private removeProperty(property: ObjectProperty, object: ObjectExpression): void {
    let start = property.start!
    let end = property.end!
    const previous = object.properties[object.properties.indexOf(property) - 1]
    const isLastInline = this.text[end] !== ',' && previous !== undefined
    if (this.text[end] === ',') end += 1
    const lineStart = this.text.lastIndexOf('\n', start - 1) + 1
    const lineEnd = this.text.indexOf('\n', end)
    if (object.properties.length === 1 && !isBlank(this.text.slice(lineStart, start))) {
      // Its object has nothing else: `{ components }` becomes `{}`.
      start = object.start! + 1
      end = object.end! - 1
    } else if (
      isBlank(this.text.slice(lineStart, start)) &&
      lineEnd !== -1 &&
      isBlank(this.text.slice(end, lineEnd))
    ) {
      start = lineStart
      end = lineEnd + 1
    } else if (isLastInline) {
      // The last of the line: the comma after the one before goes with it.
      start = previous.end!
    } else {
      while (this.text[end] === ' ') end += 1
    }
    this.edits.push({ start, end, text: '' })
    this.removed.push([property.start!, property.end!])
  }

  // --- Theme['components'] ---------------------------------------------------------------------

  private readThemeComponentsType(): void {
    const theme = this.localOf('Theme')
    if (!theme) return
    walk(this.ast.program, (node) => {
      if (node.type !== 'TSIndexedAccessType') return
      const { objectType, indexType } = node
      const isThemeComponents =
        objectType.type === 'TSTypeReference' &&
        objectType.typeName.type === 'Identifier' &&
        objectType.typeName.name === theme &&
        indexType.type === 'TSLiteralType' &&
        indexType.literal.type === 'StringLiteral' &&
        indexType.literal.value === 'components'
      if (!isThemeComponents) return
      this.edits.push({ start: node.start!, end: node.end!, text: 'ThemeComponents' })
      this.removed.push([node.start!, node.end!])
      this.imports.addImport(REACT, 'ThemeComponents', true)
    })
  }

  // --- declare module ------------------------------------------------------------------------

  private readAugmentations(): void {
    walk(this.ast.program, (node) => {
      if (node.type !== 'TSModuleDeclaration' || node.id.type !== 'StringLiteral') return
      if (node.id.value !== '@soroush.tech/design-system/theme') return
      walk(node, (inner) => {
        if (inner.type !== 'TSInterfaceDeclaration') return
        const { name } = inner.id
        if (name === 'TabsVariants') this.report(inner, inventoryFinding('EXP-004'))
        const isComponentsOfTheme =
          name === 'Theme' &&
          inner.body.body.some(
            (member) =>
              member.type === 'TSPropertySignature' &&
              member.key.type === 'Identifier' &&
              member.key.name === 'components'
          )
        if (isComponentsOfTheme || name === 'ThemeComponents')
          this.report(inner, inventoryFinding('THM-005'))
        // `Theme` is the app's registered theme now, a type: the interface a scale is added to is
        // `ThemeShape`.
        if (name === 'Theme')
          this.edits.push({ start: inner.id.start!, end: inner.id.end!, text: 'ThemeShape' })
      })
      this.splitShape(node)
    })
  }

  /**
   * `ThemeShape` is an interface of `@gild-ui/core/internal`, the scales stay in `@gild-ui/core/theme`:
   * a block of the old theme module is closed and opened again, as the other module, wherever its
   * statements change from one to the other. Its own specifier names the module its first statement
   * is in (`augmentedModule`), so no block is left empty.
   */
  private splitShape(block: TSModuleDeclaration): void {
    const quote = this.text[block.id.start!]
    let isShape = opensWithTheme(block)
    for (const statement of statementsOf(block).slice(1)) {
      if (isThemeInterface(statement) === isShape) continue
      isShape = !isShape
      const module = `${CORE}/${isShape ? 'internal' : 'theme'}`
      const first = statement.leadingComments?.[0]?.start ?? statement.start!
      const lineStart = this.text.lastIndexOf('\n', first - 1) + 1
      this.edits.push({
        start: lineStart,
        end: lineStart,
        text: `}\n\ndeclare module ${quote}${module}${quote} {\n`,
      })
    }
  }

  /** Drops the imports the edits left unused: the `Theme` of an annotation that went. */
  dropUnused(): void {
    if (this.removed.length === 0) return
    for (const name of this.localsOf('Theme')) {
      if (this.isStillUsed(name)) continue
      if (this.imports.locals.has(name)) this.imports.dropLocal(name)
      else this.dropOwnImport(name)
    }
  }

  /** Takes `name` out of the file's own import of the core theme: the statement too, when it was its only name. */
  private dropOwnImport(name: string): void {
    const { statement, spec } = this.ownImportsOf('Theme').find(
      (item) => item.spec.local.name === name
    )!
    const { specifiers } = statement
    const index = specifiers.indexOf(spec)
    if (specifiers.length === 1) {
      const end = statement.end! + lineBreakLength(this.text.slice(statement.end!))
      this.edits.push({ start: statement.start!, end, text: '' })
    } else if (index < specifiers.length - 1) {
      this.edits.push({ start: spec.start!, end: specifiers[index + 1].start!, text: '' })
    } else {
      this.edits.push({ start: specifiers[index - 1].end!, end: spec.end!, text: '' })
    }
  }

  private isStillUsed(name: string): boolean {
    let isUsed = false
    walk(this.ast.program, (node) => {
      if (
        node.type === 'ImportDeclaration' ||
        (node.type === 'ExportNamedDeclaration' && node.source)
      )
        return false
      if (node.type === 'Identifier' && node.name === name) {
        const offset = node.start!
        if (!this.removed.some(([start, end]) => offset >= start && offset < end)) isUsed = true
      }
    })
    return isUsed
  }
}

/** `Theme` under one of its local names. */
const isThemeReference = (type: Node, themes: ReadonlySet<string>): boolean =>
  type.type === 'TSTypeReference' &&
  type.typeName.type === 'Identifier' &&
  themes.has(type.typeName.name)

/** The type of a theme, `Theme`, or of an object of themes, `Record<K, Theme>`. */
const isThemeType = (type: Node, themes: ReadonlySet<string>): boolean => {
  if (isThemeReference(type, themes)) return true
  if (type.type !== 'TSTypeReference' || type.typeName.type !== 'Identifier') return false
  const params = type.typeArguments?.params
  return (
    type.typeName.name === 'Record' && params?.length === 2 && isThemeReference(params[1], themes)
  )
}

/** The statements of a `declare module` block; a shorthand one (`declare module '*.svg'`) has none. */
const statementsOf = (block: TSModuleDeclaration): Statement[] =>
  // The parser leaves `body` out of a shorthand block, which its type does not say.
  (block.body as TSModuleDeclaration['body'] | undefined)?.type === 'TSModuleBlock'
    ? (block.body as TSModuleBlock).body
    : []

/** `interface Theme { ... }`, exported or not. */
const isThemeInterface = (statement: Statement | undefined): boolean => {
  const declaration =
    statement?.type === 'ExportNamedDeclaration' ? statement.declaration : statement
  return declaration?.type === 'TSInterfaceDeclaration' && declaration.id.name === 'Theme'
}

/** Whether a `declare module` block's first statement is `interface Theme`. */
export const opensWithTheme = (block: TSModuleDeclaration): boolean =>
  isThemeInterface(statementsOf(block)[0])
