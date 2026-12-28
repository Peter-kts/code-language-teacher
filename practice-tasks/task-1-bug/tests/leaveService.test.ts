import { beforeEach, describe, expect, it } from 'vitest'
import { InsufficientBalanceError, InvalidTransitionError } from '../src/errors.ts'
import { LeaveService } from '../src/leaveService.ts'
import { EmployeeRepository, LeaveRepository } from '../src/repositories.ts'

describe('LeaveService', () => {
  let employees: EmployeeRepository
  let service: LeaveService

  const balance = async () => (await employees.find('emp-1')).leaveBalance

  beforeEach(() => {
    employees = new EmployeeRepository([{ id: 'emp-1', name: 'Ada', leaveBalance: 10 }])
    service = new LeaveService(new LeaveRepository(), employees)
  })

  it('approves a pending request and takes the days off the balance', async () => {
    const { id } = await service.request('emp-1', 3)
    const approved = await service.approve(id, 'mgr-1')
    expect(approved).toMatchObject({ status: 'approved', decidedBy: 'mgr-1' })
    expect(await balance()).toBe(7)
  })

  it('refuses to approve more days than the employee has', async () => {
    const { id } = await service.request('emp-1', 11)
    await expect(service.approve(id, 'mgr-1')).rejects.toThrow(InsufficientBalanceError)
    expect(await balance()).toBe(10)
  })

  it('will not reject a request that was already approved', async () => {
    const { id } = await service.request('emp-1', 3)
    await service.approve(id, 'mgr-1')
    await expect(service.reject(id, 'mgr-2')).rejects.toThrow(InvalidTransitionError)
  })

  it('gives the days back when approved leave is cancelled', async () => {
    const { id } = await service.request('emp-1', 3)
    await service.approve(id, 'mgr-1')
    await service.cancel(id)
    expect(await balance()).toBe(10)
  })
})
