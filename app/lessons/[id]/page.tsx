import { notFound } from 'next/navigation'
import { codeToHtml } from 'shiki'
import { getLessonById, getAdjacentLessons, LESSON_META } from '@/data/lessons'
import Sidebar from '@/components/Sidebar'
import LessonContent from '@/components/LessonContent'
import Link from 'next/link'
import type { CodeSection } from '@/lib/types'

// Generate static params for all lessons at build time
export function generateStaticParams() {
  return LESSON_META.map((l) => ({ id: l.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lesson = getLessonById(id)
  if (!lesson) return { title: 'Not Found' }
  return {
    title: `${lesson.title} | C++ Finance Tutorial`,
    description: lesson.subtitle,
  }
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lesson = getLessonById(id)
  if (!lesson) notFound()

  const { prev, next } = getAdjacentLessons(id)

  // Pre-render all code blocks with shiki on the server
  const highlightedBlocks = await Promise.all(
    lesson.sections.flatMap((section, idx) => {
      if (section.type !== 'code') return []
      return [
        (async () => {
          try {
            const html = await codeToHtml((section as CodeSection).code, {
              lang: (section as CodeSection).language === 'cpp' ? 'cpp' : (section as CodeSection).language,
              themes: {
                dark: 'github-dark',
                light: 'github-light',
              },
              defaultColor: false,
            })
            // Inject CSS variable-based theme switching
            const themedHtml = html
              .replace(/<pre[^>]*>/, (match) =>
                match.replace(
                  /style="[^"]*"/,
                  `style="background:var(--code-bg);padding:1.1rem;overflow-x:auto;font-size:0.875rem;line-height:1.6;"`
                )
              )
            return { sectionIndex: idx, html: themedHtml }
          } catch {
            // Fallback: plain pre block
            const escaped = (section as CodeSection).code
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
            return {
              sectionIndex: idx,
              html: `<pre style="background:var(--code-bg);padding:1.1rem;overflow-x:auto;font-size:0.875rem;line-height:1.6;"><code>${escaped}</code></pre>`,
            }
          }
        })(),
      ]
    })
  )

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
      <Sidebar activeLessonId={id} />

      <main style={{ flex: 1, padding: '2.5rem 2rem', overflowY: 'auto', maxWidth: '100%' }}>
        <LessonContent lesson={lesson} highlightedBlocks={highlightedBlocks} />

        {/* Prev / Next navigation */}
        <nav
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '1rem',
            marginTop: '2.5rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          <div>
            {prev && (
              <Link
                href={`/lessons/${prev.id}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                }}
              >
                ← {prev.title}
              </Link>
            )}
          </div>
          <div>
            {next && (
              <Link
                href={`/lessons/${next.id}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                }}
              >
                {next.title} →
              </Link>
            )}
          </div>
        </nav>
      </main>
    </div>
  )
}
