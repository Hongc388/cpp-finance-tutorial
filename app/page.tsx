import Link from 'next/link'
import { LESSON_META } from '@/data/lessons'
import LessonCard from '@/components/LessonCard'

export default function HomePage() {
  return (
    <main
      style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '3rem 1.5rem',
      }}
    >
      {/* Hero */}
      <section style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>💹</div>
        <h1
          style={{
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            fontWeight: 800,
            color: 'var(--text-primary)',
            margin: '0 0 1rem',
            lineHeight: 1.15,
          }}
        >
          C++ for the Financial Sector
        </h1>
        <p
          style={{
            fontSize: '1.15rem',
            color: 'var(--text-muted)',
            maxWidth: '600px',
            margin: '0 auto 2rem',
            lineHeight: 1.6,
          }}
        >
          A complete hands-on tutorial — from first principles to a live trading system.
          Run every C++ code example directly in your browser.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {['9 Lessons', 'Interactive Code Runner', 'Quizzes', 'Progress Tracking'].map((tag) => (
            <span
              key={tag}
              style={{
                background: 'var(--badge-bg)',
                color: 'var(--accent)',
                border: '1px solid var(--accent)',
                borderRadius: '20px',
                padding: '4px 14px',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* Lesson grid */}
      <section>
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '1.25rem',
            paddingBottom: '0.5rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          Course Curriculum
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1rem',
          }}
        >
          {LESSON_META.map((lesson, idx) => (
            <LessonCard key={lesson.id} lesson={lesson} index={idx} />
          ))}
        </div>
      </section>

      {/* Start CTA */}
      <section style={{ textAlign: 'center', marginTop: '3rem' }}>
        <Link
          href={`/lessons/${LESSON_META[0].id}`}
          style={{
            display: 'inline-block',
            background: 'var(--accent)',
            color: '#fff',
            textDecoration: 'none',
            borderRadius: '10px',
            padding: '12px 32px',
            fontSize: '1rem',
            fontWeight: 700,
          }}
        >
          Start Learning →
        </Link>
      </section>
    </main>
  )
}
