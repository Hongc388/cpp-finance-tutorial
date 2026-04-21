'use client'

import { useState } from 'react'
import type { QuizSection } from '@/lib/types'

interface Props extends QuizSection {
  onCorrect?: () => void
}

export default function Quiz({ question, options, answer, explanation, onCorrect }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function submit() {
    if (selected === null) return
    setSubmitted(true)
    if (selected === answer) onCorrect?.()
  }

  function reset() {
    setSelected(null)
    setSubmitted(false)
  }

  const isCorrect = submitted && selected === answer

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '1.25rem',
        margin: '1.5rem 0',
      }}
    >
      <div
        style={{
          fontSize: '0.72rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--accent)',
          marginBottom: '0.6rem',
        }}
      >
        Knowledge Check
      </div>

      <p style={{ fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>
        {question}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {options.map((opt, i) => {
          let bg = 'var(--bg-tertiary)'
          let border = 'var(--border)'
          let color = 'var(--text-primary)'

          if (submitted) {
            if (i === answer) { bg = '#1a7f3722'; border = 'var(--success)'; color = 'var(--success)' }
            else if (i === selected) { bg = '#cf222e22'; border = 'var(--danger)'; color = 'var(--danger)' }
          } else if (selected === i) {
            bg = 'var(--badge-bg)'; border = 'var(--accent)'; color = 'var(--accent)'
          }

          return (
            <button
              key={i}
              disabled={submitted}
              onClick={() => setSelected(i)}
              style={{
                background: bg,
                border: `1px solid ${border}`,
                borderRadius: '7px',
                padding: '0.65rem 1rem',
                textAlign: 'left',
                cursor: submitted ? 'default' : 'pointer',
                color,
                fontSize: '0.9rem',
                transition: 'background 0.15s, border-color 0.15s',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
              }}
            >
              <span style={{ fontWeight: 600, minWidth: '20px' }}>
                {submitted
                  ? i === answer
                    ? '✓'
                    : i === selected
                    ? '✗'
                    : String.fromCharCode(65 + i)
                  : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          )
        })}
      </div>

      {!submitted && (
        <button
          onClick={submit}
          disabled={selected === null}
          style={{
            marginTop: '1rem',
            background: selected !== null ? 'var(--accent)' : 'var(--bg-tertiary)',
            color: selected !== null ? '#fff' : 'var(--text-muted)',
            border: 'none',
            borderRadius: '7px',
            padding: '7px 18px',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: selected !== null ? 'pointer' : 'not-allowed',
          }}
        >
          Submit Answer
        </button>
      )}

      {submitted && (
        <div
          style={{
            marginTop: '1rem',
            padding: '0.75rem 1rem',
            background: isCorrect ? '#1a7f3715' : '#cf222e15',
            border: `1px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`,
            borderRadius: '7px',
          }}
        >
          <div
            style={{
              fontWeight: 700,
              color: isCorrect ? 'var(--success)' : 'var(--danger)',
              marginBottom: '0.3rem',
            }}
          >
            {isCorrect ? '✓ Correct!' : '✗ Not quite'}
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', margin: 0 }}>
            {explanation}
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: '0.6rem',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
