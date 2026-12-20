import { useState, useRef } from 'react'
import { ArrowUp } from 'lucide-react'

// Ein Tap = trainiert + Art/Körperbereich. Mehr braucht der Pulse nicht.
export const QUICK_TAGS = ['Push', 'Pull', 'Beine', 'Core', 'Ganzkörper', 'Cardio', 'Mobility']

export default function Composer({ onSubmit, onTag, activeTags = [] }) {
  const [value, setValue] = useState('')
  const inputRef = useRef(null)

  function fire() {
    const text = value.trim()
    if (!text) return
    onSubmit(text)
    setValue('')
    inputRef.current?.focus()
  }

  return (
    <div className="pulse-composer-wrap">
      {onTag && (
        <div className="pulse-quicktags" role="group" aria-label="Schnell loggen">
          {QUICK_TAGS.map((t) => (
            <button key={t} type="button" className={`pulse-quicktag${activeTags.includes(t) ? ' is-on' : ''}`} onClick={() => onTag(t)}>{t}</button>
          ))}
        </div>
      )}
      <div className="pulse-composer">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent?.isComposing) fire() }}
          placeholder="Optional: was genau? z.B. Kniebeuge"
          enterKeyHint="done"
          autoComplete="off"
        />
        <button className="pulse-send" onClick={fire} disabled={!value.trim()} aria-label="Loggen">
          <ArrowUp size={18} strokeWidth={2.75} />
        </button>
      </div>
      <div className="pulse-composer-hint">Ein Tap reicht. Sätze und Gewichte sind freiwillig.</div>
    </div>
  )
}
