import { handleRequest } from './http'

// The entry module of the Worker exports its handler alone: the runtime reads every named export
// of it as an entrypoint, and refuses one that is not a handler.
export default { fetch: handleRequest }
