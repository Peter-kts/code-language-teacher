import { describe, expect, it } from 'vitest'
import { EmployeeController } from '../src/employeeController.ts'
import { EmployeeService } from '../src/employeeService.ts'
import type { Employee, Page } from '../src/types.ts'

const people = (): Employee[] => [
  { id: 'e1', name: 'Priya', department: 'Engineering', startDate: '2023-05-01' },
  { id: 'e2', name: 'Ben', department: 'People', startDate: '2021-02-15' },
  { id: 'e3', name: 'Chloe', department: 'Engineering', startDate: '2024-01-08' },
  { id: 'e4', name: 'Amir', department: 'Finance', startDate: '2022-09-19' },
  { id: 'e5', name: 'Dana', department: 'Engineering', startDate: '2023-05-01' },
]
const call = (query: string, all = people()) =>
  new EmployeeController(new EmployeeService(all)).list(new URLSearchParams(query))
const ids = (query: string, all?: Employee[]) => (call(query, all).body as Page<Employee>).items.map((e) => e.id)

describe('extra checks', () => {
  it('filters by department in any case, and total counts only the matches', () => {
    expect(call('department=engineering&pageSize=2')).toMatchObject({ status: 200, body: { total: 3 } })
    expect(ids('department=ENGINEERING').sort()).toEqual(['e1', 'e3', 'e5'])
  })
  it('a department nobody is in gives an empty page, not an error', () => {
    expect(call('department=Legal')).toMatchObject({ status: 200, body: { items: [], total: 0 } })
  })
  it('sorts by name, both ways', () => {
    expect(ids('sort=name')).toEqual(['e4', 'e2', 'e3', 'e5', 'e1'])
    expect(ids('sort=name&order=desc')).toEqual(['e1', 'e5', 'e3', 'e2', 'e4'])
  })
  it('filters, sorts and pages together, in that order', () => {
    expect(ids('department=engineering&sort=name&page=2&pageSize=2')).toEqual(['e1'])
  })
  it('people with the same start date appear once each across pages', () => {
    const seen = [1, 2, 3, 4, 5].flatMap((page) => ids(`sort=startDate&order=desc&pageSize=1&page=${page}`))
    expect([...seen].sort()).toEqual(['e1', 'e2', 'e3', 'e4', 'e5'])
  })
  it('leaves the shared directory cache in its own order', () => {
    const all = people()
    ids('sort=name', all)
    expect(all).toEqual(people())
  })
  it.each([['sort=salary', 'sort'], ['sort=name&order=up', 'order']])('answers 400 for %s', (query, field) => {
    expect(call(query)).toMatchObject({ status: 400, body: { field } })
  })
})
