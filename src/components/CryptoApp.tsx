'use client'

import { useState } from 'react'
import { stelegraphyDecrypt, stelegraphyEncrypt } from '@/lib/crypto'
import Titlebar from './Titlebar'
import Sidebar from './Sidebar'
import ModeToggle, { type Mode } from './ModeToggle'
import ParamsBar from './ParamsBar'
import IOGrid from './IOGrid'

/** What the output says when there is nothing to show. */
const REFUSED: Record<Mode, string> = {
  encrypt: 'A character in this text is cut in half, so it cannot be written in runes.',
  decrypt: 'No message comes out. Check the key, and whether the runes are complete.',
}

function convert(mode: Mode, input: string, key: string) {
  const run = mode === 'encrypt' ? stelegraphyEncrypt : stelegraphyDecrypt
  try {
    return { output: run(input, key), problem: '' }
  } catch {
    return { output: '', problem: REFUSED[mode] }
  }
}

/**
 * CryptoApp — the single interactive entry point.
 * Marked 'use client' so all state & event handlers live here;
 * child components inherit the client context without needing their own directive.
 */
export default function CryptoApp() {
  const [mode, setMode] = useState<Mode>('encrypt')
  const [input, setInput] = useState('')
  const [key, setKey] = useState('')

  // Derived state
  const { output, problem } = convert(mode, input, key)

  const handleSwap = () => {
    setInput(output)
    setMode(mode === 'encrypt' ? 'decrypt' : 'encrypt')
  }

  return (
    <div className="app">
      <Titlebar />

      <div className="layout">
        <main className="main">
          {/* ── Panel header: title + mode toggle */}
          <div className="panel-header">
            <div className="panel-title-group">
              <h1 className="cipher-title">Stèlegraphy</h1>
              <p className="cipher-desc">
                A repeating-key XOR over Base64, written out in 64 Elder Futhark runes.
              </p>
            </div>

            <ModeToggle mode={mode} onChange={setMode} />
          </div>

          <ParamsBar keyValue={key} onKeyChange={setKey} />

          {/* ── IO panels */}
          <IOGrid
            input={input}
            output={output}
            problem={problem}
            onInputChange={setInput}
            onSwap={handleSwap}
          />
        </main>

        <Sidebar />
      </div>
    </div>
  )
}
