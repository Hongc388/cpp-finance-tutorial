'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LESSON_META } from '@/data/lessons'
import { getCompleted } from '@/lib/progress'

interface Props {
  activeLessonId?: string
}

export default function Sidebar({ activeLessonId }: Props) {
  const [completed, setCompleted] = useState<string[]>([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setCompleted(getCompleted())
  }, [activeLessonId])

  const total = LESSON_META.length
  const done = LESSON_META.filter((l) => completed.includes(l.id)).length

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle sidebar"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 40,
          background: 'var(--accent)',
          color: '#fff',
          border: 'none',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          fontSize: '1.3rem',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
        className="mobile-sidebar-btn"
      >
        ☰
      </button>

      <aside
        style={{
          width: '260px',
          minWidth: '260px',
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border)',
          padding: '1.25rem 0',
          overflowY: 'auto',
          position: 'sticky',
          top: '56px',
          height: 'calc(100vh - 56px)',
          flexShrink: 0,
        }}
      >
        {/* Progress summary */}
        <div style={{ padding: '0 1rem 1rem', borderBottom: '1px solid var(--border)' }}>
          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              marginBottom: '0.4rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Progress
          </div>
          <div
            style={{
              height: '6px',
              background: 'var(--bg-tertiary)',
              borderRadius: '3px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${(done / total) * 100}%`,
                background: 'var(--success)',
                borderRadius: '3px',
                transition: 'width 0.4s ease',
              }}
            />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
            {done} / {total} lessons completed
          </div>
        </div>

        {/* Lesson list */}
        <ul style={{ listStyle: 'none', padding: '0.5rem 0', margin: 0 }}>
          {LESSON_META.map((lesson, idx) => {
            const isActive = lesson.id === activeLessonId
            const isDone = completed.includes(lesson.id)
            return (
              <li key={lesson.id}>
                <Link
                  href={`/lessons/${lesson.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    padding: '0.6rem 1rem',
                    textDecoration: 'none',
                    background: isActive ? 'var(--bg-tertiary)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                    transition: 'background 0.15s',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.75rem',
                      minWidth: '20px',
                      color: isDone ? 'var(--success)' : 'var(--text-muted)',
                      marginTop: '2px',
                    }}
                  >
                    {isDone ? '✓' : `${idx}`}
                  </span>
                  <span>
                    <div
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                        lineHeight: 1.3,
                      }}
                    >
                      {lesson.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {lesson.estimatedMinutes} min
                    </div>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </aside>
    </>
  )
}
