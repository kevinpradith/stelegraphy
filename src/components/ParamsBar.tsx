interface ParamsBarProps {
  keyValue: string
  onKeyChange: (key: string) => void
}

export default function ParamsBar({ keyValue, onKeyChange }: ParamsBarProps) {
  return (
    <div className="params-bar">
      <div className="param-field">
        <div className="param-label-bar">
          <label className="param-label" htmlFor="param-key">
            Key
          </label>
          <button
            className="io-action"
            onClick={() => onKeyChange('')}
            disabled={keyValue.length === 0}
            aria-label="Clear key"
            type="button"
          >
            Clear
          </button>
        </div>
        <input
          id="param-key"
          type="text"
          className="param-input"
          placeholder="Master Secret Key"
          value={keyValue}
          onChange={(e) => onKeyChange(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </div>
    </div>
  )
}
