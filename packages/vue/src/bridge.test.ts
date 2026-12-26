// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import manifest from '../package.json'

// The registration of the themes with the binding (`bridge.ts`) is a module augmentation, which the
// declarations carry only where a module imports it. An entry whose declared types reach no module that
// does (`Alert`, whose component and props name no `styled`) would type `useTheme`, `StyleSheet` and the
// provider of an app that imports it alone without the app's themes. So each entry imports it itself,
// and its built declarations load it (`type-tests/entry-bridge`).
const root = process.cwd()

describe('the entries', () => {
  it.each(Object.entries(manifest.exports))(
    '%s loads the registration of the themes',
    (_, file) => {
      const path = join(root, file)
      const bridge = relative(dirname(path), join(root, 'src', 'bridge'))
        .split(sep)
        .join('/')
      const specifier = bridge.startsWith('.') ? bridge : `./${bridge}`
      expect(readFileSync(path, 'utf8')).toContain(`import '${specifier}'`)
    }
  )
})
