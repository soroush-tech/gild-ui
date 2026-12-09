import { describe, expect, it } from 'vitest'
import { importsMovedModule, isPending } from './pending'
import { step } from './index'

describe('importsMovedModule', () => {
  it('finds an import of a module the step moves: whole, by name, re-exported, loaded or required', () => {
    for (const text of [
      "import { Button } from '@soroush.tech/design-system/Button'\n",
      "import type { ThemeProvider } from '@soroush.tech/design-system/theme'\n",
      "export { ThemeProvider as Provider } from '@soroush.tech/design-system/theme'\n",
      "export * from '@soroush.tech/hooks/useToggle'\n",
      "const page = () => import('@soroush.tech/markdown/Preview')\n",
      "const { Button } = require('@soroush.tech/design-system/Button')\n",
    ]) {
      expect(importsMovedModule('src/a.tsx', text), text).toBe(true)
    }
  })

  it('passes over what the step leaves as it is, and what is no import of an old module', () => {
    for (const text of [
      // A file read by path, which the step keeps the package for.
      "import readme from 'npm/@soroush.tech/design-system/README.md?raw'\n",
      "import pkg from '@soroush.tech/markdown/package.json'\n",
      "const notes = import('@soroush.tech/markdown/README.md?raw')\n",
      // A path or a name the inventory does not know, and a whole import of a path split by name.
      "import '@soroush.tech/design-system/fancy'\n",
      "import { Mystery } from '@soroush.tech/design-system/theme'\n",
      "import * as theme from '@soroush.tech/design-system/theme'\n",
      "export * from '@soroush.tech/design-system/theme'\n",
      "const theme = require('@soroush.tech/design-system/theme')\n",
      // A mock, a path built at run time, a string, a local export, and another package.
      "vi.mock('@soroush.tech/design-system/Button')\n",
      'const load = (name: string) => import(`@soroush.tech/design-system/${name}`)\n',
      "const name = '@soroush.tech/design-system'\nexport { name }\n",
      "const x = require(name) ?? require()\nimport { Button } from '@gild-ui/react/Button'\n",
    ]) {
      expect(importsMovedModule('src/a.tsx', text), text).toBe(false)
    }
  })

  it('reads only the source files the step reads, and passes over one that does not parse', () => {
    const text = "import { Button } from '@soroush.tech/design-system/Button'\n"
    expect(importsMovedModule('src/App.vue', text)).toBe(false)
    expect(importsMovedModule('src/a.ts', `${text}const = \n`)).toBe(false)
    expect(importsMovedModule('src/a.ts', 'export const a = 1\n')).toBe(false)
  })
})

describe('isPending', () => {
  it('answers for the step whether any file of the app still imports a module it moves', () => {
    const files: Record<string, string> = {
      'src/version.ts': "import pkg from 'npm/@soroush.tech/design-system/package.json'\n",
      'src/Teams.tsx': "import { Button } from '@soroush.tech/design-system/Button'\n",
    }
    const app = (paths: string[]) => ({
      readFile: (path: string) => files[path],
      listFiles: () => paths,
    })
    expect(step.isPending).toBe(isPending)
    expect(isPending(app(['src/version.ts', 'src/gone.ts']))).toBe(false)
    expect(isPending(app(['src/version.ts', 'src/Teams.tsx']))).toBe(true)
  })
})
