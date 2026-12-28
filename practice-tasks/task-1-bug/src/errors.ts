import type { LeaveStatus } from './types.ts'

export class NotFoundError extends Error {
  constructor(kind: string, id: string) {
    super(`${kind} ${id} not found`)
    this.name = 'NotFoundError'
  }
}

export class InvalidTransitionError extends Error {
  constructor(from: LeaveStatus, to: LeaveStatus) {
    super(`Cannot move a leave request from ${from} to ${to}`)
    this.name = 'InvalidTransitionError'
  }
}

export class InsufficientBalanceError extends Error {
  constructor(available: number, requested: number) {
    super(`Requested ${requested} days but only ${available} are available`)
    this.name = 'InsufficientBalanceError'
  }
}
