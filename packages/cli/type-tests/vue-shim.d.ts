// What the TypeScript of a Vue app reads of a component when tsc checks it alone: vue-tsc reads the
// components themselves, as the smoke test runs it on a whole app.
declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent
  export default component
}
