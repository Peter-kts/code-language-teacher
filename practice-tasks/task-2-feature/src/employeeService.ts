import type { Employee, Page } from './types.ts'

export interface ListOptions {
  page: number
  pageSize: number
}

export class EmployeeService {
  private readonly employees: readonly Employee[]

  /** `employees` is the shared directory cache: other parts of the app read the same array. */
  constructor(employees: readonly Employee[]) {
    this.employees = employees
  }

  list({ page, pageSize }: ListOptions): Page<Employee> {
    const start = (page - 1) * pageSize
    return {
      items: this.employees.slice(start, start + pageSize),
      page,
      pageSize,
      total: this.employees.length,
    }
  }
}
