import type { LessonMeta, Lesson } from '@/lib/types'
import lesson0 from './lesson-0'
import lesson1 from './lesson-1'
import lesson2 from './lesson-2'
import lesson3 from './lesson-3'
import lesson4 from './lesson-4'
import lesson5 from './lesson-5'
import lesson6 from './lesson-6'
import lesson7 from './lesson-7'
import lesson8 from './lesson-8'

// ─────────────────────────────────────────────────────────────────────────────
// TO ADD A NEW LESSON:
//   1. Create data/lessons/lesson-N.ts following the Lesson type
//   2. Import it above
//   3. Add it to ALL_LESSONS below — that's it, the site updates automatically
// ─────────────────────────────────────────────────────────────────────────────
export const ALL_LESSONS: Lesson[] = [
  lesson0,
  lesson1,
  lesson2,
  lesson3,
  lesson4,
  lesson5,
  lesson6,
  lesson7,
  lesson8,
]

export const LESSON_META: LessonMeta[] = ALL_LESSONS.map(({ id, slug, title, subtitle, estimatedMinutes }) => ({
  id,
  slug,
  title,
  subtitle,
  estimatedMinutes,
}))

export function getLessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id)
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.slug === slug)
}

export function getAdjacentLessons(id: string): { prev: LessonMeta | null; next: LessonMeta | null } {
  const idx = ALL_LESSONS.findIndex((l) => l.id === id)
  return {
    prev: idx > 0 ? LESSON_META[idx - 1] : null,
    next: idx < ALL_LESSONS.length - 1 ? LESSON_META[idx + 1] : null,
  }
}
