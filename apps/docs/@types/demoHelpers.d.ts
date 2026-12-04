// The demo scope spreads the package's story helpers into live-edited code and never reads a
// name from them. They are read from source at run time and are no part of the built
// declarations, so the type-check sees each as this opaque module (`paths` in tsconfig.app.json).
export {}
