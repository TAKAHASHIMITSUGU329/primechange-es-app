import { SURVEY_CATEGORIES, THANKS_CATEGORIES } from '@/lib/constants'

export type SurveyCategory = (typeof SURVEY_CATEGORIES)[number]
export type ThanksCategory = keyof typeof THANKS_CATEGORIES
export type Role = 'STAFF' | 'MANAGER' | 'EXECUTIVE'
export type Position = 'MAID' | 'CHECKER' | 'MANAGER' | 'SUPERVISOR'

export interface SessionUser {
  staffId: string
  name: string
  email: string
  role: Role
  hotelId: string
  hotelName: string
  position: Position
}

export interface EsIndexData {
  hotelKey: string
  hotelName: string
  esIndex: number
  reviewScore: number
  categories: Record<string, number>
}
