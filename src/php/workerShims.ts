// The worker runs code written for other places, so give it the few globals that code reaches for.
// Imported first by php.worker.ts, before anything else loads.

const g = globalThis as Record<string, unknown>

// php-parser (the instrumenter's parser) reads process.arch, which only Node has, to decide how
// big a whole number can be. Say "32-bit": php-wasm's PHP really is 32-bit (PHP_INT_MAX is
// 2147483647), so the two agree.
g.process ??= { arch: 'wasm32', env: {} }

// php-wasm's browser build expects a page: it lists document and window as event targets while
// it starts, though nothing here ever draws or listens. A worker has neither, so stand-ins that
// find nothing are enough.
g.window ??= globalThis
g.document ??= {
  getElementById: () => null,
  querySelector: () => null,
  addEventListener: () => {},
  removeEventListener: () => {},
  body: null,
}

export {}
