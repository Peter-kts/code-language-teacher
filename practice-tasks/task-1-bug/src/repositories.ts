import { NotFoundError } from './errors.ts'
import type { Employee, LeaveRequest } from './types.ts'

/** Stands in for the network trip to the database. */
const roundTrip = () => new Promise<void>((resolve) => setImmediate(resolve))

export class LeaveRepository {
  private readonly rows = new Map<string, LeaveRequest>()

  async find(id: string): Promise<LeaveRequest> {
    await roundTrip()
    const row = this.rows.get(id)
    if (!row) throw new NotFoundError('Leave request', id)
    return { ...row }
  }

  /** UPDATE leave_requests SET ... WHERE id = $1 (or INSERT when it is new) */
  async save(request: LeaveRequest): Promise<LeaveRequest> {
    await roundTrip()
    this.rows.set(request.id, { ...request })
    return { ...request }
  }
}

export class EmployeeRepository {
  private readonly rows = new Map<string, Employee>()

  constructor(employees: Employee[]) {
    for (const employee of employees) this.rows.set(employee.id, { ...employee })
  }

  async find(id: string): Promise<Employee> {
    await roundTrip()
    const row = this.rows.get(id)
    if (!row) throw new NotFoundError('Employee', id)
    return { ...row }
  }

  /** UPDATE employees SET leave_balance = leave_balance + $2 WHERE id = $1 */
  async adjustBalance(id: string, days: number): Promise<void> {
    await roundTrip()
    const row = this.rows.get(id)
    if (!row) throw new NotFoundError('Employee', id)
    row.leaveBalance += days
  }
}
