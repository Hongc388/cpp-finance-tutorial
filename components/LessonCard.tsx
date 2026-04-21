'use client'

import Link from 'next/link'
import type { LessonMeta } from '@/lib/types'

const LESSON_ICONS = ['💡', '⚙️', '🔢', '🏗️', '📦', '📐', '🚀', '🏦', '🎯']

interface Props {
  lesson: LessonMeta
  index: number
}

export default function LessonCard({ lesson, index }: Props) {
  return (
    <Link href={`/lessons/${lesson.id}`} style={{ textDecoration: 'none' }}>
      <div
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '1.25rem',
          cursor: 'pointer',
          transition: 'border-color 0.2s, transform 0.15s, box-shadow 0.15s',
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget as HTMLDivElement
          el.style.borderColor = 'var(--accent)'
          el.style.transform = 'translateY(-2px)'
          el.style.boxShadow = '0 4px 16px rgba(0,0,0,0.2)'
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget as HTMLDivElement
          el.style.borderColor = 'var(--border)'
          el.style.transform = 'translateY(0)'
          el.style.boxShadow = 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
          <span style={{ fontSize: '1.75rem', lineHeight: 1 }}>
            {LESSON_ICONS[index] ?? '📖'}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              Lesson {index} · {lesson.estimatedMinutes} min
            </div>
            <div
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: '0.3rem',
                lineHeight: 1.3,
              }}
            >
              {lesson.title}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              {lesson.subtitle}
            </div>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', alignSelf: 'center' }}>→</span>
        </div>
      </div>
    </Link>
  )
}
