import type { EmployeeService } from './employeeService.ts'
import type { ApiResponse } from './types.ts'
import { positiveInt, ValidationError } from './validation.ts'

const DEFAULT_PAGE_SIZE = 20
const MAX_PAGE_SIZE = 100

export class EmployeeController {
  private readonly service: EmployeeService

  constructor(service: EmployeeService) {
    this.service = service
  }

  /** GET /employees?page=1&pageSize=20 */
  list(query: URLSearchParams): ApiResponse {
    try {
      const page = positiveInt(query, 'page', 1)
      const pageSize = positiveInt(query, 'pageSize', DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE)
      return { status: 200, body: this.service.list({ page, pageSize }) }
    } catch (error) {
      if (error instanceof ValidationError) {
        return { status: 400, body: { field: error.field, message: error.message } }
      }
      throw error
    }
  }
}
