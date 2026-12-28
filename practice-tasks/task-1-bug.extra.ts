import { beforeEach, describe, expect, it } from 'vitest'
import { InsufficientBalanceError, InvalidTransitionError } from '../src/errors.ts'
import { LeaveService } from '../src/leaveService.ts'
import { EmployeeRepository, LeaveRepository } from '../src/repositories.ts'

describe('extra checks', () => {
  let employees: EmployeeRepository
  let service: LeaveService
  const balance = async () => (await employees.find('emp-1')).leaveBalance

  beforeEach(() => {
    employees = new EmployeeRepository([{ id: 'emp-1', name: 'Ada', leaveBalance: 10 }])
    service = new LeaveService(new LeaveRepository(), employees)
  })

  it('a second approval, one after the other, fails and takes no more days', async () => {
    const { id } = await service.request('emp-1', 3)
    await service.approve(id, 'mgr-1')
    await expect(service.approve(id, 'mgr-1')).rejects.toThrow(InvalidTransitionError)
    expect(await balance()).toBe(7)
  })

  it('two approvals at the same moment: one wins, one fails, days are taken once', async () => {
    const { id } = await service.request('emp-1', 3)
    const results = await Promise.allSettled([service.approve(id, 'mgr-1'), service.approve(id, 'mgr-2')])
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
    const failed = results.find((r) => r.status === 'rejected')
    expect(failed?.reason).toBeInstanceOf(InvalidTransitionError)
    expect(await balance()).toBe(7)
  })

  it('a rejected request cannot be approved', async () => {
    const { id } = await service.request('emp-1', 3)
    await service.reject(id, 'mgr-1')
    await expect(service.approve(id, 'mgr-1')).rejects.toThrow(InvalidTransitionError)
    expect(await balance()).toBe(10)
  })

  it('an approval that fails for lack of days leaves the request pending', async () => {
    const { id } = await service.request('emp-1', 11)
    await expect(service.approve(id, 'mgr-1')).rejects.toThrow(InsufficientBalanceError)
    await expect(service.reject(id, 'mgr-1')).resolves.toMatchObject({ status: 'rejected' })
  })
})
