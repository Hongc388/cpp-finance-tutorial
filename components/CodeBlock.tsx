'use client'

import { useState } from 'react'
import CodeRunner from './CodeRunner'

interface Props {
  code: string
  language: string
  title?: string
  runnable: boolean
  highlightedHtml: string
}

export default function CodeBlock({ code, title, runnable, highlightedHtml }: Props) {
  const [copied, setCopied] = useState(false)
  const [showRunner, setShowRunner] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      style={{
        border: '1px solid var(--code-border)',
        borderRadius: '10px',
        overflow: 'hidden',
        margin: '1.25rem 0',
        background: 'var(--code-bg)',
      }}
    >
      {/* Header bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 0.85rem',
          background: 'var(--bg-tertiary)',
          borderBottom: '1px solid var(--code-border)',
          minHeight: '38px',
        }}
      >
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
          {title ?? 'C++'}
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {runnable && (
            <button
              onClick={() => setShowRunner((s) => !s)}
              title="Run this code"
              style={{
                background: showRunner ? 'var(--success)' : 'var(--bg-secondary)',
                color: showRunner ? '#fff' : 'var(--text-muted)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '3px 10px',
                fontSize: '0.78rem',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'background 0.15s, color 0.15s',
              }}
            >
              {showRunner ? '▼ Hide' : '▶ Run'}
            </button>
          )}
          <button
            onClick={copy}
            title="Copy code"
            style={{
              background: 'var(--bg-secondary)',
              color: copied ? 'var(--success)' : 'var(--text-muted)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '3px 10px',
              fontSize: '0.78rem',
              cursor: 'pointer',
              transition: 'color 0.15s',
            }}
          >
            {copied ? '✓ Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Syntax-highlighted code */}
      <div
        style={{ overflowX: 'auto', fontSize: '0.875rem', lineHeight: 1.6 }}
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />

      {/* Inline code runner */}
      {showRunner && <CodeRunner code={code} />}
    </div>
  )
}
