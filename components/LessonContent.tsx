'use client'

import { useState } from 'react'
import Quiz from './Quiz'
import CodeBlock from './CodeBlock'
import FillInBlank from './FillInBlank'
import CodeTrace from './CodeTrace'
import Callout from './Callout'
import { markComplete, isComplete } from '@/lib/progress'
import type { Lesson, FillInBlankSection, TraceSection, CalloutSection } from '@/lib/types'

interface HighlightedBlock {
  sectionIndex: number
  key: string
  html?: string
  beforeHtml?: string
  afterHtml?: string
}

interface Props {
  lesson: Lesson
  highlightedBlocks: HighlightedBlock[]
}

export default function LessonContent({ lesson, highlightedBlocks }: Props) {
  const [done, setDone] = useState(() => isComplete(lesson.id))

  function handleMarkComplete() {
    markComplete(lesson.id)
    setDone(true)
  }

  function getBlock(index: number) {
    return highlightedBlocks.find((b) => b.sectionIndex === index)
  }

  return (
    <article style={{ maxWidth: '860px', width: '100%' }}>
      {/* Lesson header */}
      <header style={{ marginBottom: '2rem' }}>
        <div
          style={{
            fontSize: '0.78rem',
            color: 'var(--accent)',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            marginBottom: '0.4rem',
          }}
        >
          {lesson.estimatedMinutes} min read
        </div>
        <h1
          style={{
            fontSize: '2rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            margin: '0 0 0.5rem',
            lineHeight: 1.2,
          }}
        >
          {lesson.title}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', margin: 0 }}>
          {lesson.subtitle}
        </p>
      </header>

      {/* Sections */}
      {lesson.sections.map((section, idx) => {
        if (section.type === 'text') {
          return (
            <div key={idx} className="prose" style={{ marginBottom: '0.5rem' }}>
              <MarkdownRenderer content={section.content} />
            </div>
          )
        }

        if (section.type === 'code') {
          return (
            <CodeBlock
              key={idx}
              code={section.code}
              language={section.language}
              title={section.title}
              runnable={section.runnable}
              highlightedHtml={getBlock(idx)?.html ?? ''}
            />
          )
        }

        if (section.type === 'quiz') {
          return <Quiz key={idx} {...section} />
        }

        if (section.type === 'callout') {
          return <Callout key={idx} {...(section as CalloutSection)} />
        }

        if (section.type === 'trace') {
          const s = section as TraceSection
          return (
            <CodeTrace
              key={idx}
              {...s}
              highlightedHtml={getBlock(idx)?.html ?? ''}
            />
          )
        }

        if (section.type === 'fill_in_blank') {
          const s = section as FillInBlankSection
          const block = getBlock(idx)
          return (
            <FillInBlank
              key={idx}
              {...s}
              beforeHtml={block?.beforeHtml ?? ''}
              afterHtml={block?.afterHtml ?? ''}
            />
          )
        }

        return null
      })}

      {/* Complete button */}
      <div
        style={{
          marginTop: '3rem',
          paddingTop: '2rem',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        {done ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--success)',
              fontWeight: 600,
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>✓</span>
            Lesson completed!
          </div>
        ) : (
          <button
            onClick={handleMarkComplete}
            style={{
              background: 'var(--success)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 22px',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Mark as Complete
          </button>
        )}
      </div>
    </article>
  )
}

// Simple markdown renderer — handles the subset used in lesson content
function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Table detection
    if (i + 1 < lines.length && lines[i + 1].startsWith('|---')) {
      const headers = line.split('|').filter(Boolean).map((h) => h.trim())
      const rows: string[][] = []
      i += 2 // skip header and separator
      while (i < lines.length && lines[i].startsWith('|')) {
        rows.push(lines[i].split('|').filter(Boolean).map((c) => c.trim()))
        i++
      }
      elements.push(
        <table key={i} style={{ width: '100%', borderCollapse: 'collapse', margin: '1rem 0', fontSize: '0.9rem' }}>
          <thead>
            <tr>
              {headers.map((h, j) => (
                <th
                  key={j}
                  style={{ border: '1px solid var(--border)', padding: '0.5rem 0.75rem', background: 'var(--bg-secondary)', textAlign: 'left' }}
                  dangerouslySetInnerHTML={{ __html: inlineMarkdown(h) }}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    style={{ border: '1px solid var(--border)', padding: '0.5rem 0.75rem', background: ri % 2 ? 'var(--bg-secondary)' : 'transparent' }}
                    dangerouslySetInnerHTML={{ __html: inlineMarkdown(cell) }}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )
      continue
    }

    // Code block
    if (line.startsWith('```')) {
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++
      elements.push(
        <pre
          key={i}
          style={{
            background: 'var(--code-bg)',
            border: '1px solid var(--code-border)',
            borderRadius: '8px',
            padding: '1rem',
            overflowX: 'auto',
            margin: '1rem 0',
            fontSize: '0.875rem',
            lineHeight: 1.6,
          }}
        >
          <code style={{ fontFamily: '"SFMono-Regular", Consolas, monospace' }}>
            {codeLines.join('\n')}
          </code>
        </pre>
      )
      continue
    }

    // Headings
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={i} style={{ fontSize: '1.1rem', fontWeight: 600, margin: '1.5rem 0 0.5rem', color: 'var(--text-primary)' }}
          dangerouslySetInnerHTML={{ __html: inlineMarkdown(line.slice(4)) }} />
      )
    } else if (line.startsWith('## ')) {
      elements.push(
        <h2 key={i} style={{ fontSize: '1.5rem', fontWeight: 700, margin: '2rem 0 0.75rem', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border)', color: 'var(--text-primary)' }}
          dangerouslySetInnerHTML={{ __html: inlineMarkdown(line.slice(3)) }} />
      )
    } else if (line.startsWith('# ')) {
      elements.push(
        <h1 key={i} style={{ fontSize: '1.8rem', fontWeight: 800, margin: '1.5rem 0 0.75rem', color: 'var(--text-primary)' }}
          dangerouslySetInnerHTML={{ __html: inlineMarkdown(line.slice(2)) }} />
      )
    }
    // Horizontal rule
    else if (line.startsWith('---')) {
      elements.push(<hr key={i} style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.5rem 0' }} />)
    }
    // Blockquote
    else if (line.startsWith('> ')) {
      elements.push(
        <blockquote key={i} style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '1rem', margin: '1rem 0', color: 'var(--text-muted)', fontStyle: 'italic' }}
          dangerouslySetInnerHTML={{ __html: inlineMarkdown(line.slice(2)) }} />
      )
    }
    // Unordered list
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      const listItems: string[] = [line.slice(2)]
      while (i + 1 < lines.length && (lines[i + 1].startsWith('- ') || lines[i + 1].startsWith('* '))) {
        i++
        listItems.push(lines[i].slice(2))
      }
      elements.push(
        <ul key={i} style={{ margin: '0.5rem 0 0.75rem 1.5rem' }}>
          {listItems.map((item, li) => (
            <li key={li} style={{ margin: '0.3rem 0', color: 'var(--text-primary)' }}
              dangerouslySetInnerHTML={{ __html: inlineMarkdown(item) }} />
          ))}
        </ul>
      )
    }
    // Numbered list
    else if (/^\d+\. /.test(line)) {
      const listItems: string[] = [line.replace(/^\d+\. /, '')]
      while (i + 1 < lines.length && /^\d+\. /.test(lines[i + 1])) {
        i++
        listItems.push(lines[i].replace(/^\d+\. /, ''))
      }
      elements.push(
        <ol key={i} style={{ margin: '0.5rem 0 0.75rem 1.5rem' }}>
          {listItems.map((item, li) => (
            <li key={li} style={{ margin: '0.3rem 0', color: 'var(--text-primary)' }}
              dangerouslySetInnerHTML={{ __html: inlineMarkdown(item) }} />
          ))}
        </ol>
      )
    }
    // Non-empty paragraph
    else if (line.trim()) {
      elements.push(
        <p key={i} style={{ margin: '0.75rem 0', color: 'var(--text-primary)' }}
          dangerouslySetInnerHTML={{ __html: inlineMarkdown(line) }} />
      )
    }

    i++
  }

  return <>{elements}</>
}

function inlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, `<code style="font-family:monospace;font-size:0.875em;background:var(--bg-tertiary);border:1px solid var(--border);border-radius:4px;padding:0.15em 0.4em;color:var(--accent)">$1</code>`)
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" style="color:var(--accent);text-decoration:underline">$1</a>')
}
