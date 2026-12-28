import { randomUUID } from 'node:crypto'
import { InsufficientBalanceError, InvalidTransitionError } from './errors.ts'
import type { EmployeeRepository, LeaveRepository } from './repositories.ts'
import type { LeaveRequest } from './types.ts'

export class LeaveService {
  private readonly leave: LeaveRepository
  private readonly employees: EmployeeRepository

  constructor(leave: LeaveRepository, employees: EmployeeRepository) {
    this.leave = leave
    this.employees = employees
  }

  async request(employeeId: string, days: number): Promise<LeaveRequest> {
    if (!Number.isInteger(days) || days <= 0) throw new RangeError('days must be a positive whole number')
    await this.employees.find(employeeId)
    return this.leave.save({ id: randomUUID(), employeeId, days, status: 'pending' })
  }

  async approve(id: string, managerId: string): Promise<LeaveRequest> {
    const request = await this.leave.find(id)
    const employee = await this.employees.find(request.employeeId)
    if (employee.leaveBalance < request.days) {
      throw new InsufficientBalanceError(employee.leaveBalance, request.days)
    }

    await this.employees.adjustBalance(employee.id, -request.days)
    return this.leave.save({ ...request, status: 'approved', decidedBy: managerId })
  }

  async reject(id: string, managerId: string): Promise<LeaveRequest> {
    const request = await this.leave.find(id)
    if (request.status !== 'pending') throw new InvalidTransitionError(request.status, 'rejected')
    return this.leave.save({ ...request, status: 'rejected', decidedBy: managerId })
  }

  /** Cancelling approved leave gives the days back. */
  async cancel(id: string): Promise<LeaveRequest> {
    const request = await this.leave.find(id)
    if (request.status !== 'pending' && request.status !== 'approved') {
      throw new InvalidTransitionError(request.status, 'cancelled')
    }
    if (request.status === 'approved') await this.employees.adjustBalance(request.employeeId, request.days)
    return this.leave.save({ ...request, status: 'cancelled' })
  }
}
