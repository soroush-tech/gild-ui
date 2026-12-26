// The package's programmatic API: build the server and connect it to any transport.
export { createMcpServer, SERVER_NAME } from './server'
export { content, findComponent, findDoc, findVersion } from './content'
export { migrateCommand, planMigration, type MigrationPlan } from './migration'
export { search, type SearchHit, type SearchSource } from './search'
export type {
  ComponentRecord,
  ContentBundle,
  DocRecord,
  MigrationGuide,
  TokenScale,
  VersionContent,
} from './types'
