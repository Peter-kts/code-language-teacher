import { ADVANCED } from './advanced'
import { ALGORITHMS } from './algorithms'
import { FIRST } from './first'
import { GRAPHS } from './graphs'
import { LINKED } from './linked'
import { PATTERNS } from './patterns'
import { ADVANCED_PHP } from './php/advanced'
import { ALGORITHMS_PHP } from './php/algorithms'
import { FIRST_PHP } from './php/first'
import { GRAPHS_PHP } from './php/graphs'
import { LINKED_PHP } from './php/linked'
import { PATTERNS_PHP } from './php/patterns'
import type { Reference } from './types'

const BASE = { ...FIRST, ...PATTERNS, ...LINKED, ...GRAPHS, ...ADVANCED, ...ALGORITHMS }
const PHP = { ...FIRST_PHP, ...PATTERNS_PHP, ...LINKED_PHP, ...GRAPHS_PHP, ...ADVANCED_PHP, ...ALGORITHMS_PHP }

/**
 * Worked answers for every problem, by id (only the tests use them). A missing PHP answer
 * shows up as an empty string, which reference.test.ts reports by problem id.
 */
export const REFERENCES: Record<string, Reference> = Object.fromEntries(
  Object.entries(BASE).map(([id, r]) => [
    id,
    { ...r, php: PHP[id]?.php ?? '', slow: r.slow && { ...r.slow, php: PHP[id]?.slow ?? '' } },
  ]),
)
