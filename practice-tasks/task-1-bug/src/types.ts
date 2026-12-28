export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled'

export interface LeaveRequest {
  id: string
  employeeId: string
  days: number
  status: LeaveStatus
  /** The manager who approved or rejected the request. */
  decidedBy?: string
}

export interface Employee {
  id: string
  name: string
  /** Paid days off still available. */
  leaveBalance: number
}
