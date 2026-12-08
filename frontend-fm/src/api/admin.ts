import { request } from './activities'

export type AdminAccount = { email: string; role: 'USER' | 'MENTOR' | 'ADMIN' }
export type AccountLookup = { found: boolean; account: AdminAccount | null }
export type MentorAssignment = { account: AdminAccount; changed: boolean }

export const findAdminAccount = (email: string) =>
  request<AccountLookup>(`admin/accounts?email=${encodeURIComponent(email.trim())}`)

export const assignMentor = (email: string) =>
  request<MentorAssignment>('admin/accounts/mentor', { email: email.trim(), confirmed: true })
