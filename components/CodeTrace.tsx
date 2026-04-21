'use client'

import { useState } from 'react'
import type { TraceSection } from '@/lib/types'

interface Props extends TraceSection {
  highlightedHtml: string
}

export default function CodeTrace({ title, code, answer, hint, highlightedHtml }: Props) {
  const [userAnswer, setUserAnswer] = useState('')
  const [revealed, setReveal] = useState(false)
  const [checked, setChecked] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const isCorrect = userAnswer.trim() === answer.trim()

  return (
    <div
      style={{
        border: '1px solid var(--border)',
        borderRadius: '10px',
        overflow: 'hidden',
        margin: '1.5rem 0',
        background: 'var(--bg-secondary)',
      }}
    >
      {/* Header */}
      <div
        style={{
          background: 'var(--bg-tertiary)',
          borderBottom: '1px solid var(--border)',
          padding: '0.6rem 1rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1rem' }}>🔍</span>
          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)' }}>
            Trace Exercise
          </span>
          {title && (
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>— {title}</span>
          )}
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          What does this print?
        </span>
      </div>

      {/* Code */}
      <div
        style={{ borderBottom: '1px solid var(--border)', overflowX: 'auto', fontSize: '0.875rem', lineHeight: 1.6 }}
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />

      {/* Answer area */}
      <div style={{ padding: '1rem' }}>
        <label
          style={{
            display: 'block',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            marginBottom: '0.4rem',
            fontWeight: 600,
          }}
        >
          Your predicted output:
        </label>
        <textarea
          value={userAnswer}
          onChange={(e) => { setUserAnswer(e.target.value); setChecked(false) }}
          disabled={revealed}
          rows={3}
          placeholder={'Type the exact output here...\n(include newlines as they would appear)'}
          style={{
            width: '100%',
            background: 'var(--bg-primary)',
            border: checked
              ? `1px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`
              : '1px solid var(--border)',
            borderRadius: '7px',
            padding: '0.65rem 0.85rem',
            color: 'var(--text-primary)',
            fontFamily: '"SFMono-Regular", Consolas, monospace',
            fontSize: '0.825rem',
            lineHeight: 1.6,
            resize: 'vertical',
            outline: 'none',
          }}
        />

        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.65rem', flexWrap: 'wrap' }}>
          {!revealed && (
            <button
              onClick={() => setChecked(true)}
              disabled={!userAnswer.trim()}
              style={{
                background: userAnswer.trim() ? 'var(--accent)' : 'var(--bg-tertiary)',
                color: userAnswer.trim() ? '#fff' : 'var(--text-muted)',
                border: 'none',
                borderRadius: '7px',
                padding: '6px 16px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: userAnswer.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              Check Answer
            </button>
          )}

          {!revealed && hint && (
            <button
              onClick={() => setShowHint(true)}
              style={{
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '7px',
                padding: '6px 14px',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                cursor: 'pointer',
              }}
            >
              💡 Hint
            </button>
          )}

          <button
            onClick={() => setReveal(true)}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: '7px',
              padding: '6px 14px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            Reveal Answer
          </button>
        </div>

        {/* Hint */}
        {showHint && !revealed && hint && (
          <div
            style={{
              marginTop: '0.75rem',
              padding: '0.6rem 0.85rem',
              background: 'var(--badge-bg)',
              border: '1px solid var(--accent)',
              borderRadius: '7px',
              fontSize: '0.875rem',
              color: 'var(--text-primary)',
            }}
          >
            💡 {hint}
          </div>
        )}

        {/* Check result */}
        {checked && !revealed && (
          <div
            style={{
              marginTop: '0.75rem',
              padding: '0.65rem 0.9rem',
              background: isCorrect ? '#1a7f3715' : '#f8514915',
              border: `1px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`,
              borderRadius: '7px',
              fontSize: '0.875rem',
              color: isCorrect ? 'var(--success)' : 'var(--danger)',
              fontWeight: 600,
            }}
          >
            {isCorrect
              ? '✓ Correct! Great job tracing the code.'
              : "✗ Not quite — check spacing and newlines carefully, then try again."}
          </div>
        )}

        {/* Revealed answer */}
        {revealed && (
          <div
            style={{
              marginTop: '0.75rem',
              padding: '0.75rem 0.9rem',
              background: 'var(--bg-primary)',
              border: '1px solid var(--success)',
              borderRadius: '7px',
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.3rem' }}>
              ✓ Correct Output:
            </div>
            <pre
              style={{
                margin: 0,
                fontFamily: '"SFMono-Regular", Consolas, monospace',
                fontSize: '0.825rem',
                color: 'var(--text-primary)',
                whiteSpace: 'pre',
              }}
            >
              {answer}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
