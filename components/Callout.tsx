import type { CalloutSection } from '@/lib/types'

const VARIANTS = {
  tip: {
    icon: '💡',
    label: 'Tip',
    border: '#3fb950',
    bg: '#1a7f3715',
    labelColor: '#3fb950',
  },
  mistake: {
    icon: '⚠️',
    label: 'Common Mistake',
    border: '#f85149',
    bg: '#f8514915',
    labelColor: '#f85149',
  },
  warning: {
    icon: '🔔',
    label: 'Warning',
    border: '#d29922',
    bg: '#d2992215',
    labelColor: '#d29922',
  },
  info: {
    icon: 'ℹ️',
    label: 'Note',
    border: '#58a6ff',
    bg: '#58a6ff15',
    labelColor: '#58a6ff',
  },
}

export default function Callout({ variant, title, content }: CalloutSection) {
  const v = VARIANTS[variant]

  return (
    <div
      style={{
        border: `1px solid ${v.border}`,
        borderLeft: `4px solid ${v.border}`,
        borderRadius: '8px',
        padding: '1rem 1.1rem',
        margin: '1.25rem 0',
        background: v.bg,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.45rem',
          marginBottom: content ? '0.45rem' : 0,
        }}
      >
        <span style={{ fontSize: '1rem' }}>{v.icon}</span>
        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: v.labelColor }}>
          {v.label}
          {title ? ` — ${title}` : ''}
        </span>
      </div>
      {content && (
        <p
          style={{
            margin: 0,
            fontSize: '0.9rem',
            color: 'var(--text-primary)',
            lineHeight: 1.6,
          }}
          dangerouslySetInnerHTML={{
            __html: content
              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
              .replace(/`([^`]+)`/g, `<code style="font-family:monospace;font-size:0.875em;background:var(--bg-tertiary);border:1px solid var(--border);border-radius:4px;padding:0.1em 0.35em;color:var(--accent)">$1</code>`),
          }}
        />
      )}
    </div>
  )
}
