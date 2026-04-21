'use client'

import { useState } from 'react'
import type { FillInBlankSection } from '@/lib/types'

interface Props extends FillInBlankSection {
  beforeHtml: string
  afterHtml: string
}

type RunState = 'idle' | 'loading' | 'success' | 'error' | 'correct'

export default function FillInBlank({
  title,
  instruction,
  codeBefore,
  codeAfter,
  placeholder,
  solution,
  expectedOutput,
  beforeHtml,
  afterHtml,
}: Props) {
  const [userCode, setUserCode] = useState('')
  const [runState, setRunState] = useState<RunState>('idle')
  const [output, setOutput] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [showSolution, setShowSolution] = useState(false)

  async function runCode() {
    const fullCode = codeBefore + '\n' + userCode + '\n' + codeAfter
    setRunState('loading')
    setOutput('')
    setErrorMsg('')

    try {
      const res = await fetch('/api/run-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: fullCode }),
      })
      const data = await res.json()

      if (!res.ok) { setRunState('error'); setErrorMsg(data.error ?? 'Server error'); return }

      const { stdout, stderr, compile_output, status } = data

      if (status.id === 3) {
        const out = stdout ?? '(no output)'
        setOutput(out)
        const isCorrect = expectedOutput ? out.includes(expectedOutput) : true
        setRunState(isCorrect ? 'correct' : 'success')
      } else if (status.id === 6) {
        setRunState('error')
        setErrorMsg(compile_output ?? 'Compilation error')
      } else {
        setRunState('error')
        setErrorMsg(stderr ?? status.description)
      }
    } catch (e) {
      setRunState('error')
      setErrorMsg(`Network error: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  const borderColor =
    runState === 'correct' ? 'var(--success)' :
    runState === 'success' ? 'var(--accent)' :
    runState === 'error'   ? 'var(--danger)' :
    'var(--border)'

  return (
    <div
      style={{
        border: `1px solid var(--border)`,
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
          gap: '0.5rem',
        }}
      >
        <span>✏️</span>
        <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#d29922' }}>
          Fill-in-the-Blank Exercise
        </span>
        {title && (
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>— {title}</span>
        )}
      </div>

      {/* Instruction */}
      <div
        style={{
          padding: '0.75rem 1rem',
          borderBottom: '1px solid var(--border)',
          background: '#d2992210',
        }}
      >
        <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
          <strong>Task:</strong> {instruction}
        </span>
      </div>

      {/* Code before */}
      {codeBefore.trim() && (
        <div
          style={{ borderBottom: '2px dashed var(--border)', overflowX: 'auto', fontSize: '0.875rem', lineHeight: 1.6, opacity: 0.85 }}
          dangerouslySetInnerHTML={{ __html: beforeHtml }}
        />
      )}

      {/* User input */}
      <div
        style={{
          padding: '0.75rem 1rem',
          background: '#d2992208',
          borderBottom: codeBefore.trim() || codeAfter.trim() ? '2px dashed var(--border)' : undefined,
        }}
      >
        <div style={{ fontSize: '0.75rem', color: '#d29922', fontWeight: 600, marginBottom: '0.4rem', fontFamily: 'monospace' }}>
          // ✏️ YOUR CODE HERE
        </div>
        <textarea
          value={userCode}
          onChange={(e) => { setUserCode(e.target.value); if (runState !== 'idle') setRunState('idle') }}
          rows={4}
          placeholder={placeholder}
          style={{
            width: '100%',
            background: 'var(--bg-primary)',
            border: `1px solid ${borderColor}`,
            borderRadius: '7px',
            padding: '0.65rem 0.85rem',
            color: 'var(--text-primary)',
            fontFamily: '"SFMono-Regular", Consolas, monospace',
            fontSize: '0.825rem',
            lineHeight: 1.6,
            resize: 'vertical',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
        />
      </div>

      {/* Code after */}
      {codeAfter.trim() && (
        <div
          style={{ borderBottom: '1px solid var(--border)', overflowX: 'auto', fontSize: '0.875rem', lineHeight: 1.6, opacity: 0.85 }}
          dangerouslySetInnerHTML={{ __html: afterHtml }}
        />
      )}

      {/* Controls + output */}
      <div style={{ padding: '0.85rem 1rem' }}>
        <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={runCode}
            disabled={!userCode.trim() || runState === 'loading'}
            style={{
              background: !userCode.trim() || runState === 'loading' ? 'var(--bg-tertiary)' : 'var(--accent)',
              color: !userCode.trim() || runState === 'loading' ? 'var(--text-muted)' : '#fff',
              border: 'none',
              borderRadius: '7px',
              padding: '6px 18px',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: !userCode.trim() || runState === 'loading' ? 'not-allowed' : 'pointer',
            }}
          >
            {runState === 'loading' ? '⏳ Running…' : '▶ Run My Code'}
          </button>

          <button
            onClick={() => setShowSolution((s) => !s)}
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
            {showSolution ? '🙈 Hide Solution' : '👁 Show Solution'}
          </button>
        </div>

        {/* Output */}
        {(runState === 'success' || runState === 'correct' || runState === 'error') && (
          <div
            style={{
              background: 'var(--bg-primary)',
              border: `1px solid ${runState === 'error' ? 'var(--danger)' : runState === 'correct' ? 'var(--success)' : 'var(--accent)'}`,
              borderRadius: '7px',
              padding: '0.7rem 0.9rem',
              fontFamily: '"SFMono-Regular", Consolas, monospace',
              fontSize: '0.825rem',
              lineHeight: 1.6,
              color: runState === 'error' ? 'var(--danger)' : 'var(--text-primary)',
              whiteSpace: 'pre-wrap',
              maxHeight: '220px',
              overflowY: 'auto',
              marginBottom: '0.6rem',
            }}
          >
            {runState === 'error' ? errorMsg : output}
          </div>
        )}

        {runState === 'correct' && (
          <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600 }}>
            ✓ Correct output! Well done.
          </div>
        )}

        {/* Solution */}
        {showSolution && (
          <div
            style={{
              marginTop: '0.75rem',
              padding: '0.75rem 0.9rem',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              borderRadius: '7px',
            }}
          >
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
              Solution:
            </div>
            <pre
              style={{
                margin: 0,
                fontFamily: '"SFMono-Regular", Consolas, monospace',
                fontSize: '0.825rem',
                color: 'var(--accent)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {solution}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
