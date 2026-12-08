/**
 * Worked answers for a problem, used only by the tests (reference.test.ts): every problem
 * must be solvable in every language, and its slow version (when it has a speed test) must
 * run out of steps, so the speed test really tells a slow answer from a fast one.
 */
export interface Reference {
  python: string
  javascript: string
  php: string
  /** The simple slow answer the first hint describes. Required when the problem has a speed test. */
  slow?: { python: string; javascript: string; php: string }
}

/** Python and JavaScript answers, by problem id; the PHP ones live in php/ and are joined in index.ts. */
export type References = Record<string, Omit<Reference, 'php' | 'slow'> & { slow?: { python: string; javascript: string } }>

/** PHP answers by problem id, with the slow one wherever the problem has a speed test. */
export type PhpReferences = Record<string, { php: string; slow?: string }>
