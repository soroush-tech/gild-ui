// A page that shows a package of its own: it reads the package's files through an alias of node_modules.
import pkg from 'npm/@soroush.tech/markdown/package.json'
import readme from 'npm/@soroush.tech/design-system/README.md?raw'

export const shown = { version: pkg.version, readme }
