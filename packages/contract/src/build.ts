import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const newest = (dir: string, recursive: boolean): number =>
  readdirSync(dir, { withFileTypes: true }).reduce((latest, entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return recursive ? Math.max(latest, newest(path, true)) : latest
    return Math.max(latest, statSync(path).mtimeMs)
  }, 0)

/**
 * A package needs a build when it has none, or when its sources or manifest are newer than its output.
 * The sources of `@gild-ui/shared` (`packages/shared/src`, beside it) are compiled into each package
 * that uses it, so they count as its sources too. The output is the files at the top of `dist`, or,
 * for a package that builds into a folder for each platform (`dist/web`, `dist/native`), its files
 * at any depth.
 */
export const isStale = (packageDir: string): boolean => {
  const dist = join(packageDir, 'dist')
  if (!existsSync(dist)) return true
  const shared = join(packageDir, '..', 'shared', 'src')
  const sources = Math.max(
    newest(join(packageDir, 'src'), true),
    statSync(join(packageDir, 'package.json')).mtimeMs,
    existsSync(shared) ? newest(shared, true) : 0
  )
  return sources > (newest(dist, false) || newest(dist, true))
}

/** Builds the packages whose output is missing or older than their sources; returns the names it built. */
export const ensureBuilt = (
  root: string,
  names: string[],
  exec: typeof execFileSync = execFileSync
): string[] => {
  const stale = names.filter((name) => isStale(join(root, name)))
  for (const name of stale) {
    exec('pnpm', ['--filter', `@gild-ui/${name}`, 'build'], {
      cwd: root,
      stdio: 'inherit',
      shell: true,
    })
  }
  return stale
}
