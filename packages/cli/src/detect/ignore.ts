// The files of an app that are its own source: not build output, and not what git ignores. A
// built bundle or a report holds the old packages' names too, and nobody edits it by hand, so
// `migrate` reads neither. The `.gitignore` files are read as git reads them, from the app's
// folder up to the root of its repository and in every folder below it; no git command runs.
import { existsSync } from 'node:fs'
import { dirname, join, posix, relative, sep } from 'node:path'

/**
 * The folders that hold output or dependencies, skipped wherever they are, with no `.gitignore`
 * too. The hidden ones are listed as well: a list of paths may come from elsewhere than
 * `listAppFiles`, which leaves out hidden folders.
 */
export const SKIPPED_FOLDERS = new Set([
  'node_modules',
  'dist',
  'build',
  'out',
  'coverage',
  'public',
  'storybook-static',
  '.next',
  '.nuxt',
  '.output',
  '.vercel',
  '.turbo',
  '.cache',
])

/** One line of a `.gitignore`, read for the paths of the app. */
export interface IgnoreRule {
  /** The folder of the app the rule's `.gitignore` is in (`''`, `src/`): it applies below it only. */
  base: string
  /** What comes before a path below `base` in the rule's own terms: the app's folder from a `.gitignore` above the app (`apps/web/`). */
  prefix: string
  pattern: RegExp
  isNegated: boolean
  isDirectoryOnly: boolean
}

/** What a regular expression reads as more than itself. */
const SPECIAL = /[.*+?^${}()|[\]\\]/

/** A character read as itself, escaped where a regular expression would read it as more. */
const literal = (char: string) => (SPECIAL.test(char) ? `\\${char}` : char)

/** The bracket expression of `segment` from `[` at `start` to `]` at `close`, `[!ab]` -> `[^ab]`. */
function bracketSource(segment: string, start: number, close: number): string {
  const body = segment.slice(start + 1, close).replaceAll('\\', '\\\\')
  return body.startsWith('!') ? `[^${body.slice(1)}]` : `[${body}]`
}

/** One segment of a pattern, `*.log`, `[ab]?`, as the source of a regular expression. */
function segmentSource(segment: string): string {
  let source = ''
  let index = 0
  while (index < segment.length) {
    const char = segment[index]
    const close = char === '[' ? segment.indexOf(']', index + 2) : -1
    if (char === '*') source += '[^/]*'
    else if (char === '?') source += '[^/]'
    else if (char === '\\' && index + 1 < segment.length) {
      index += 1
      source += literal(segment[index])
    } else if (close === -1) source += literal(char)
    else {
      source += bracketSource(segment, index, close)
      index = close
    }
    index += 1
  }
  return source
}

/** A line of a `.gitignore` without its trailing spaces, but for one a backslash escapes (`a\ `). */
function trimTrailingSpaces(line: string): string {
  let end = line.length
  while (end > 0 && /\s/.test(line[end - 1])) end -= 1
  return line[end - 1] === '\\' && end < line.length ? line.slice(0, end + 1) : line.slice(0, end)
}

/** A pattern of `.gitignore`, its slashes and its `**` read, as the source of a regular expression. */
function patternSource(pattern: string): string {
  const segments = pattern.split('/')
  return segments
    .map((segment, index) => {
      const isLast = index === segments.length - 1
      if (segment === '**') return isLast ? '.*' : '(?:.*/)?'
      return segmentSource(segment) + (isLast ? '' : '/')
    })
    .join('')
}

/** The rules of one `.gitignore`, for the paths below `base`, each after `prefix`. */
export function readIgnoreRules(text: string, base: string, prefix = ''): IgnoreRule[] {
  const rules: IgnoreRule[] = []
  for (const raw of text.split(/\r?\n/)) {
    let line = trimTrailingSpaces(raw)
    if (line === '' || line.startsWith('#')) continue
    const isNegated = line.startsWith('!')
    if (isNegated || line.startsWith(String.raw`\!`) || line.startsWith(String.raw`\#`)) {
      line = line.slice(1)
    }
    const isDirectoryOnly = line.endsWith('/')
    if (isDirectoryOnly) line = line.slice(0, -1)
    // A slash at the start or in the middle ties the pattern to the folder of its `.gitignore`.
    const isAnchored = line.includes('/')
    if (line.startsWith('/')) line = line.slice(1)
    if (line === '') continue
    const pattern = new RegExp(`^${isAnchored ? '' : '(?:.*/)?'}${patternSource(line)}$`)
    rules.push({ base, prefix, pattern, isNegated, isDirectoryOnly })
  }
  return rules
}

/** Whether `rules` ignore a path of the app: the last rule that matches it decides. */
export function isIgnored(
  rules: readonly IgnoreRule[],
  path: string,
  isDirectory: boolean
): boolean {
  let ignored = false
  for (const rule of rules) {
    if (!path.startsWith(rule.base) || (rule.isDirectoryOnly && !isDirectory)) continue
    if (rule.pattern.test(rule.prefix + path.slice(rule.base.length))) ignored = !rule.isNegated
  }
  return ignored
}

/**
 * The rules of the `.gitignore` files above the app's folder `root`, up to the root of the
 * repository it is in (the folder with `.git`), the highest first. None when the app is not in a
 * repository, or is its root.
 */
export function readOuterIgnoreRules(
  root: string,
  readFile: (path: string) => string | undefined
): IgnoreRule[] {
  const folders: string[] = []
  for (let folder = root; !existsSync(join(folder, '.git')); folder = dirname(folder)) {
    if (dirname(folder) === folder) return []
    folders.unshift(dirname(folder))
  }
  return folders.flatMap((folder) => {
    const prefix = `${relative(folder, root).split(sep).join('/')}/`
    return readIgnoreRules(readFile(join(folder, '.gitignore')) ?? '', '', prefix)
  })
}

/**
 * The paths of `paths` (files, from the app's folder) that are the app's own: none in a folder of
 * output or dependencies, and none that a `.gitignore` of the app (`readFile`), or one of `outer`
 * above it, ignores - a file in an ignored folder included, as git has it.
 */
export function filterAppFiles(
  paths: readonly string[],
  readFile: (path: string) => string | undefined,
  outer: readonly IgnoreRule[] = []
): string[] {
  /** `src/x` -> `src/`, the folder a path is in as rules name it; `''` for the app's own folder. */
  const folderOf = (path: string) => {
    const folder = posix.dirname(path)
    return folder === '.' ? '' : `${folder}/`
  }
  const rulesInFolder = new Map<string, readonly IgnoreRule[]>()
  /** The rules that apply in `folder`: those above it, then its own `.gitignore`'s, which win. */
  const rulesIn = (folder: string): readonly IgnoreRule[] => {
    let rules = rulesInFolder.get(folder)
    if (!rules) {
      const above = folder === '' ? outer : rulesIn(folderOf(folder.slice(0, -1)))
      rules = [...above, ...readIgnoreRules(readFile(`${folder}.gitignore`) ?? '', folder)]
      rulesInFolder.set(folder, rules)
    }
    return rules
  }
  const ignoredFolders = new Map<string, boolean>()
  /** Whether a folder (`src/gen`) is skipped: itself, or a folder it is in. */
  const isFolderIgnored = (folder: string): boolean => {
    let ignored = ignoredFolders.get(folder)
    if (ignored === undefined) {
      const parent = posix.dirname(folder)
      ignored =
        (parent !== '.' && isFolderIgnored(parent)) ||
        SKIPPED_FOLDERS.has(posix.basename(folder)) ||
        isIgnored(rulesIn(folderOf(folder)), folder, true)
      ignoredFolders.set(folder, ignored)
    }
    return ignored
  }
  return paths.filter((path) => {
    const folder = posix.dirname(path)
    if (folder !== '.' && isFolderIgnored(folder)) return false
    return !isIgnored(rulesIn(folderOf(path)), path, false)
  })
}
