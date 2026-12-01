import { apiGet, apiRequest } from './client.ts'
import type { Member } from './members.ts'

export type TrainingType = 'FitBox' | 'Kickbox' | 'Circuit' | 'Kids' | 'Mma' | 'Bjj' | 'Sparring' | 'Private'

export type Training = {
  id: number
  /** DateOnly, e.g. "2026-11-05" */
  date: string
  type: TrainingType
  createdBy: string
  createdAt: string
  updatedAt: string | null
}

export const trainingTypeLabels: Record<TrainingType, string> = {
  FitBox: 'FitBox',
  Kickbox: 'Kickbox',
  Circuit: 'Kruhový tréning',
  Kids: 'Deti',
  Mma: 'MMA',
  Bjj: 'BJJ',
  Sparring: 'Sparring',
  Private: 'Súkromný tréning',
}

export const trainingTypeColors: Record<TrainingType, string> = {
  FitBox: 'pink',
  Kickbox: 'blue',
  Circuit: 'orange',
  Kids: 'yellow',
  Mma: 'red',
  Bjj: 'teal',
  Sparring: 'grape',
  Private: 'violet',
}

export const trainingTypeOptions = (Object.keys(trainingTypeLabels) as TrainingType[]).map((value) => ({
  value,
  label: trainingTypeLabels[value],
}))

export function getMemberTrainings(memberId: string | number, signal?: AbortSignal) {
  return apiGet<Training[]>(`/members/${encodeURIComponent(memberId)}/trainings`, signal)
}

/** `from` / `to` are inclusive DateOnly strings ("YYYY-MM-DD"); omit for no bound. */
export function getTrainings(filter: { from?: string; to?: string }, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (filter.from) params.set('from', filter.from)
  if (filter.to) params.set('to', filter.to)
  const query = params.toString()
  return apiGet<Training[]>(`/trainings${query ? `?${query}` : ''}`, signal)
}

export type CreateTrainingRequest = {
  /** DateOnly, e.g. "2026-11-05" */
  date: string
  type: TrainingType
}

export function createTraining(request: CreateTrainingRequest) {
  return apiRequest<Training>('POST', '/trainings', { body: request })
}

export type UpdateTrainingRequest = {
  /** DateOnly, e.g. "2026-11-05" */
  date: string
  type: TrainingType
}

/** PUT /trainings/{id}. Changes the training's date and type. */
export function updateTraining(id: number, request: UpdateTrainingRequest) {
  return apiRequest<Training | undefined>('PUT', `/trainings/${encodeURIComponent(id)}`, { body: request })
}

export function getTraining(id: string | number, signal?: AbortSignal) {
  return apiGet<Training>(`/trainings/${encodeURIComponent(id)}`, signal)
}

/** Members who attended the training. */
export function getTrainingMembers(id: string | number, signal?: AbortSignal) {
  return apiGet<Member[]>(`/trainings/${encodeURIComponent(id)}/members`, signal)
}

/** Replaces the training's attendees with `memberIds`. */
export function setTrainingMembers(id: string | number, memberIds: number[]) {
  return apiRequest<Training>('PUT', `/trainings/${encodeURIComponent(id)}/members`, { body: { memberIds } })
}
