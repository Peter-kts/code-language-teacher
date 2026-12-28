import { describe, expect, it } from 'vitest'
import { EmployeeController } from '../src/employeeController.ts'
import { EmployeeService } from '../src/employeeService.ts'
import type { Employee } from '../src/types.ts'

const EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'Priya', department: 'Engineering', startDate: '2023-05-01' },
  { id: 'e2', name: 'Ben', department: 'People', startDate: '2021-02-15' },
  { id: 'e3', name: 'Chloe', department: 'Engineering', startDate: '2024-01-08' },
  { id: 'e4', name: 'Amir', department: 'Finance', startDate: '2022-09-19' },
]

const get = (query = '') =>
  new EmployeeController(new EmployeeService(EMPLOYEES)).list(new URLSearchParams(query))

describe('GET /employees', () => {
  it('returns everyone in directory order by default', () => {
    expect(get()).toEqual({ status: 200, body: { items: EMPLOYEES, page: 1, pageSize: 20, total: 4 } })
  })

  it('returns one page at a time', () => {
    expect(get('page=2&pageSize=3')).toMatchObject({ status: 200, body: { items: [{ id: 'e4' }], total: 4 } })
  })

  it.each(['page=0', 'page=abc', 'pageSize=101'])('answers 400 for %s', (query) => {
    expect(get(query).status).toBe(400)
  })
})
