import { useState } from 'react'

interface IOPaneProps {
  id: string
  label: string
  value: string
  placeholder: string
  /** Without it the pane shows a result: it can be copied, not changed. */
  onChange?: (value: string) => void
  /** Why there is no result. */
  problem?: string
}

const countOf = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`

export default function IOPane({ id, label, value, placeholder, onChange, problem }: IOPaneProps) {
  const [copied, setCopied] = useState(false)

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard API unavailable — silently fail
    }
  }

  return (
    <div className="io-panel">
      {/* ── Label bar */}
      <div className="io-label-bar">
        <span className="io-label" id={`${id}-label`}>
          {label}
        </span>

        {onChange ? (
          <button
            className="io-action"
            onClick={() => onChange('')}
            disabled={value.length === 0}
            aria-label="Clear input"
          >
            Clear
          </button>
        ) : (
          <button
            className={`io-action${copied ? ' is-copied' : ''}`}
            onClick={handleCopy}
            disabled={value.length === 0}
            aria-label="Copy output"
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        )}
      </div>

      {/* ── In the page even when empty: only then does a screen reader hear a text arrive in it */}
      {!onChange && (
        <p className="io-problem" role="status">
          {problem}
        </p>
      )}

      {/* ── Textarea */}
      <textarea
        className={`io-textarea${onChange ? '' : ' is-output'}`}
        id={id}
        aria-labelledby={`${id}-label`}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={problem ? '' : placeholder}
        readOnly={!onChange}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
      />

      {/* ── Footer stats */}
      <div className="io-footer">
        <span className="io-stat">{countOf(value.length, 'char')}</span>
        {onChange && <span className="io-stat">{countOf(wordCount, 'word')}</span>}
      </div>
    </div>
  )
}
