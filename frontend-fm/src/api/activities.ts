import { apiUrl } from './base'

export type CategoryOption = { id: string; code: string; name: string; active: boolean; dailyGoalMinutes: number | null; personal: boolean }
export type PlaceOption = { id: string; name: string; latitude: number; longitude: number; radiusM: number }
export type JournalActivity = { id: string; title: string; description?: string; startAt: string; endAt: string; categoryId: string; placeId?: string }
export type ActivityDetails = JournalActivity & { categoryName: string; placeName?: string; source: string; status: string; createdAt: string; updatedAt: string }
export type DayActivity = { id: string; title: string; description?: string; categoryId: string; categoryName: string;
  placeId?: string; placeName?: string; startAt: string; endAt: string; segmentStartAt: string; segmentEndAt: string; durationMinutes: number }
export type CategoryTotal = { categoryId: string; code: string; name: string; minutes: number; dailyGoalMinutes: number | null }
export type DailyJournal = { date: string; zone: string; activities: DayActivity[]; totals: CategoryTotal[] }
export type Overlap = { title: string; startAt: string; endAt: string }
export type ActivityInput = { title: string; startAt: string | null; endAt: string | null; categoryId: string | null; placeId: string | null; description: string; confirmOverlap: boolean; source?: 'MANUAL' | 'SUGGESTION' | 'AI' }
export type ActivityDraft = { title: string | null; startAt: string | null; endAt: string | null; categoryId: string | null; placeId: string | null; source: 'SUGGESTION' | 'AI'; fields: Record<string, string>; placeCandidates?: { id: string; name: string }[] }
export type ContextSuggestion = { reason: string; draft: ActivityDraft | null }
export type PlaceCandidate = { id: string; name: string; distanceM: number; radiusM: number }
export type PlaceRecognition = { recognized: boolean; candidates: PlaceCandidate[] }

export class JournalError extends Error {
  status: number
  fields: Record<string, string>
  overlaps: Overlap[]
  constructor(status: number, fields: Record<string, string>, overlaps: Overlap[], message?: string) {
    super(message ?? (status === 0 ? 'Povezava s strežnikom ni uspela.' : 'Zahteva ni uspela.'))
    this.status = status
    this.fields = fields
    this.overlaps = overlaps
  }
}

export async function request<T>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST'): Promise<T> {
  try {
    const headers: Record<string, string> = {}
    if (method !== 'GET') {
      const csrfResponse = await fetch(apiUrl('auth/csrf'), {credentials: 'include',})
      if (!csrfResponse.ok) throw new Error('csrf')
      const csrf: { headerName: string; token: string } = await csrfResponse.json()
      headers[csrf.headerName] = csrf.token
      headers['Content-Type'] = 'application/json'
    }
    const response = await fetch(apiUrl(path), {
      method,
      credentials: 'include',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new JournalError(response.status, error.fields ?? {}, error.overlaps ?? [], error.message)
    }
    return response.status === 204 ? undefined as T : await response.json()
  } catch (error) {
    if (error instanceof JournalError) throw error
    throw new JournalError(0, {}, [])
  }
}

export const getCategories = () => request<CategoryOption[]>('categories')
export const getOwnCategories = () => request<CategoryOption[]>('categories/mine')
export const createCategory = (category: { name: string; dailyGoalMinutes: number }) =>
  request<CategoryOption>('categories', category)
export const updateCategory = (id: string, category: { name: string; dailyGoalMinutes: number }) =>
  request<CategoryOption>(`categories/${id}`, category, 'PUT')
export const deleteCategory = (id: string) => request<void>(`categories/${id}`, undefined, 'DELETE')
export const getPlaces = () => request<PlaceOption[]>('places')
export const recognizePlace = (latitude: number, longitude: number) =>
  request<PlaceRecognition>(`places/recognition?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`)
export const getActivities = (date: string) => request<JournalActivity[]>(`activities?date=${date}&zone=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`)
export const getDailyJournal = (date: string) => request<DailyJournal>(`journal/day?date=${date}&zone=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`)
export const createActivity = (activity: ActivityInput) => request<JournalActivity>('activities', activity)
export const getActivity = (id: string) => request<ActivityDetails>(`activities/${id}`)
export const updateActivity = (id: string, activity: Omit<ActivityInput, 'source'>) => request<JournalActivity>(`activities/${id}`, activity, 'PUT')
export const getContextSuggestion = (placeId: string, startAt: string) => request<ContextSuggestion>('activities/context-suggestion', {
  placeId, startAt, zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
})
export const getTextDraft = (text: string) => request<ActivityDraft>('activities/text-draft', {
  text, referenceDate: new Date().toLocaleDateString('en-CA'), zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
})
