// The style types of the engine, strict, for this package's own sources: every style is checked key by
// key against the platform's types, so a misspelt key or a value the platform lacks is an error. No
// entry imports this file, so the built declarations and an app keep the engine's default.
declare module '@umber-style/react-hybrid' {
  interface StyleTypeOptions {
    isStrict: true
  }
}

export {}
