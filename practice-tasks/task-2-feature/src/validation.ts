export class ValidationError extends Error {
  readonly field: string

  constructor(field: string, message: string) {
    super(message)
    this.name = 'ValidationError'
    this.field = field
  }
}

/** Reads a whole number of at least 1 from the query, or `fallback` when it is missing. */
export function positiveInt(query: URLSearchParams, field: string, fallback: number, max = Infinity): number {
  const raw = query.get(field)
  if (raw === null) return fallback
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 1 || value > max) {
    throw new ValidationError(field, `${field} must be a whole number from 1${max === Infinity ? '' : ` to ${max}`}`)
  }
  return value
}
