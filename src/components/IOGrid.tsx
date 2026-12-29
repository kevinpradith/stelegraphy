import IOPane from './IOPane'
import SwapButton from './SwapButton'

interface IOGridProps {
  input: string
  output: string
  problem: string
  onInputChange: (value: string) => void
  onSwap: () => void
}

export default function IOGrid({ input, output, problem, onInputChange, onSwap }: IOGridProps) {
  return (
    <div className="io-grid">
      <IOPane
        id="io-input"
        label="Input"
        value={input}
        onChange={onInputChange}
        placeholder="Type or paste text here…"
      />

      <div className="swap-col">
        <SwapButton onClick={onSwap} disabled={output.length === 0} />
      </div>

      <IOPane
        id="io-output"
        label="Output"
        value={output}
        problem={problem}
        placeholder="Output appears here…"
      />
    </div>
  )
}
