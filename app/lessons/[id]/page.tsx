import { notFound } from 'next/navigation'
import { codeToHtml } from 'shiki'
import { getLessonById, getAdjacentLessons, LESSON_META } from '@/data/lessons'
import Sidebar from '@/components/Sidebar'
import LessonContent from '@/components/LessonContent'
import Link from 'next/link'
import type { CodeSection, FillInBlankSection, TraceSection } from '@/lib/types'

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

async function highlight(code: string, lang = 'cpp'): Promise<string> {
  try {
    const html = await codeToHtml(code, {
      lang,
      themes: { dark: 'github-dark', light: 'github-light' },
      defaultColor: false,
    })
    return html.replace(
      /<pre[^>]*>/,
      `<pre style="background:var(--code-bg);padding:1.1rem;overflow-x:auto;font-size:0.875rem;line-height:1.6;">`
    )
  } catch {
    const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    return `<pre style="background:var(--code-bg);padding:1.1rem;overflow-x:auto;font-size:0.875rem;line-height:1.6;"><code>${escaped}</code></pre>`
  }
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const lesson = getLessonById(id)
  if (!lesson) notFound()

  const { prev, next } = getAdjacentLessons(id)

  // Pre-render highlighted HTML for code, trace, and fill-in-blank sections
  const highlightedBlocks = (
    await Promise.all(
      lesson.sections.map(async (section, idx) => {
        if (section.type === 'code') {
          const s = section as CodeSection
          return { sectionIndex: idx, key: 'html', html: await highlight(s.code, s.language) }
        }
        if (section.type === 'trace') {
          const s = section as TraceSection
          return { sectionIndex: idx, key: 'html', html: await highlight(s.code) }
        }
        if (section.type === 'fill_in_blank') {
          const s = section as FillInBlankSection
          const [beforeHtml, afterHtml] = await Promise.all([
            s.codeBefore.trim() ? highlight(s.codeBefore) : Promise.resolve(''),
            s.codeAfter.trim()  ? highlight(s.codeAfter)  : Promise.resolve(''),
          ])
          return { sectionIndex: idx, key: 'fill', beforeHtml, afterHtml }
        }
        return null
      })
    )
  ).filter(Boolean) as Array<{
    sectionIndex: number
    key: string
    html?: string
    beforeHtml?: string
    afterHtml?: string
  }>

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 56px)' }}>
      <Sidebar activeLessonId={id} />

      <main style={{ flex: 1, padding: '2.5rem 2rem', overflowY: 'auto', maxWidth: '100%' }}>
        <LessonContent lesson={lesson} highlightedBlocks={highlightedBlocks} />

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
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}
              >
                ← {prev.title}
              </Link>
            )}
          </div>
          <div>
            {next && (
              <Link
                href={`/lessons/${next.id}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}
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
