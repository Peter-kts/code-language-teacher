export interface Employee {
  id: string
  name: string
  department: string
  /** ISO date, e.g. 2024-03-01 */
  startDate: string
}

export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  /** How many items match in total, across every page. */
  total: number
}

export interface ApiResponse {
  status: number
  body: unknown
}
