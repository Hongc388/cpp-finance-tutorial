import type { LessonMeta, Lesson } from '@/lib/types'
import lesson0  from './lesson-0'
import lesson1  from './lesson-1'
import lesson2  from './lesson-2'
import lesson2a from './lesson-2a'
import lesson2b from './lesson-2b'
import lesson2c from './lesson-2c'
import lesson2d from './lesson-2d'
import lesson2e from './lesson-2e'
import lesson3  from './lesson-3'
import lesson4  from './lesson-4'
import lesson5  from './lesson-5'
import lesson6  from './lesson-6'
import lesson7  from './lesson-7'
import lesson8  from './lesson-8'
import lesson9  from './lesson-9'

// ─────────────────────────────────────────────────────────────────────────────
// TO ADD A NEW LESSON:
//   1. Create data/lessons/lesson-N.ts following the Lesson type in lib/types.ts
//   2. Import it above
//   3. Add it to ALL_LESSONS below — sidebar, progress, home page all auto-update
// ─────────────────────────────────────────────────────────────────────────────
export const ALL_LESSONS: Lesson[] = [
  lesson0,   // Why C++ in Finance?
  lesson1,   // Environment Setup
  lesson2,   // Fundamentals overview (brief)
  lesson2a,  // Types, Variables & I/O
  lesson2b,  // Control Flow
  lesson2c,  // Functions
  lesson2d,  // Arrays, Strings & Pointers
  lesson2e,  // References, const & Move Semantics
  lesson3,   // OOP
  lesson4,   // STL & Data Structures
  lesson5,   // Numerical Methods (Black-Scholes, Monte Carlo)
  lesson6,   // Performance & HFT
  lesson7,   // Full Trading System
  lesson8,   // Final Project
  lesson9,   // Smart Pointers & Memory Management
]

export const LESSON_META: LessonMeta[] = ALL_LESSONS.map(
  ({ id, slug, title, subtitle, estimatedMinutes }) => ({
    id,
    slug,
    title,
    subtitle,
    estimatedMinutes,
  })
)

export function getLessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id)
}

export function getLessonBySlug(slug: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.slug === slug)
}

export function getAdjacentLessons(
  id: string
): { prev: LessonMeta | null; next: LessonMeta | null } {
  const idx = ALL_LESSONS.findIndex((l) => l.id === id)
  return {
    prev: idx > 0 ? LESSON_META[idx - 1] : null,
    next: idx < ALL_LESSONS.length - 1 ? LESSON_META[idx + 1] : null,
  }
}
