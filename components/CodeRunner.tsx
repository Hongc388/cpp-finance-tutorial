'use client'

import { useState } from 'react'

interface Props {
  code: string
}

type RunState = 'idle' | 'loading' | 'success' | 'error'

export default function CodeRunner({ code }: Props) {
  const [state, setState] = useState<RunState>('idle')
  const [output, setOutput] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  async function run() {
    setState('loading')
    setOutput('')
    setErrorMsg('')

    try {
      const res = await fetch('/api/run-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })

      const data = await res.json()

      if (!res.ok) {
        setState('error')
        setErrorMsg(data.error ?? 'Unknown error from server')
        return
      }

      const { stdout, stderr, compile_output, status } = data

      // Status IDs: 1=In Queue, 2=Processing, 3=Accepted, 4=Wrong Answer,
      //             5=TLE, 6=Compile Error, 7+=Runtime Error
      if (status.id === 3) {
        setState('success')
        setOutput(stdout ?? '(no output)')
      } else if (status.id === 6) {
        setState('error')
        setErrorMsg(compile_output ?? 'Compilation error')
      } else if (status.id >= 7) {
        setState('error')
        setErrorMsg(stderr ?? `Runtime error: ${status.description}`)
      } else {
        setState('error')
        setErrorMsg(status.description)
      }
    } catch (e) {
      setState('error')
      setErrorMsg(`Network error: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  const borderColor =
    state === 'success' ? 'var(--success)' :
    state === 'error'   ? 'var(--danger)'  :
    'var(--border)'

  return (
    <div
      style={{
        borderTop: '1px solid var(--code-border)',
        padding: '0.85rem',
        background: 'var(--bg-secondary)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <button
          onClick={run}
          disabled={state === 'loading'}
          style={{
            background: state === 'loading' ? 'var(--bg-tertiary)' : 'var(--accent)',
            color: state === 'loading' ? 'var(--text-muted)' : '#fff',
            border: 'none',
            borderRadius: '7px',
            padding: '6px 16px',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: state === 'loading' ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s',
          }}
        >
          {state === 'loading' ? '⏳ Running…' : '▶ Run Code'}
        </button>
        {state === 'success' && (
          <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>✓ Execution complete</span>
        )}
        {state === 'error' && (
          <span style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>✗ Error</span>
        )}
      </div>

      {(state === 'success' || state === 'error') && (
        <div
          style={{
            background: 'var(--bg-primary)',
            border: `1px solid ${borderColor}`,
            borderRadius: '7px',
            padding: '0.75rem 1rem',
            fontFamily: '"SFMono-Regular", Consolas, monospace',
            fontSize: '0.825rem',
            lineHeight: 1.6,
            color: state === 'error' ? 'var(--danger)' : 'var(--text-primary)',
            whiteSpace: 'pre-wrap',
            maxHeight: '300px',
            overflowY: 'auto',
          }}
        >
          {state === 'success' ? output : errorMsg}
        </div>
      )}
    </div>
  )
}
