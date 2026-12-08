import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  consonantLabels,
  createDictionary,
  dateCode,
  findMatchingWords,
  isNoun,
  longestFirst,
  monthConsonantLabels,
  parseNouns,
  parsePhrases,
  shortestFirst,
  vowelLabels,
} from './bookend.js'
import { clampDay, isDayInput, isMonthInput, isValidDate, isValidMonth, stepDate } from './dates.js'
import { usePersistentState } from './usePersistentState.js'
import { useUpdateCheck } from './useUpdateCheck.js'
import { RulesSidebar } from './RulesSidebar.jsx'
// Built into the page (?raw) so the single-file build works offline.
import cmudictText from './dictionaries/cmudict.txt?raw'
import knownWordsText from './dictionaries/known-words.txt?raw'
import cmudictLicense from './dictionaries/CMUDICT-LICENSE.txt?raw'
import wordnetLicense from './dictionaries/WORDNET-LICENSE.txt?raw'
import { version } from '../package.json'
import './App.css'

const PAGE_SIZE = 200

/** Adds delta to the number, wrapping 999 ↔ 000. Empty input starts from 000 (+) or 999 (−). */
function stepDigits(digits, delta) {
  const n = digits === '' ? (delta > 0 ? -1 : 0) : Number(digits)
  return String((n + delta + 1000) % 1000).padStart(3, '0')
}


/** A date-mode code as a date: 'H05' -> '11/05', '031' -> '10/31'. */
function codeAsDate(code) {
  const month = code[0] === 'H' ? 11 : code[0] === 'W' ? 12 : Number(code[0]) || 10
  return `${month}/${code.slice(1)}`
}

function App() {
  const [dict, setDict] = useState(null)
  const [digits, setDigits] = usePersistentState('digits', '')
  // Every option starts on for a first-time visitor; after that, their choices are remembered.
  const [sortShortest, setSortShortest] = usePersistentState('sortShortest', true)
  const [commonOnly, setCommonOnly] = usePersistentState('hideNames', true)
  const [hideAmbiguous, setHideAmbiguous] = usePersistentState('hideAmbiguous', true)
  const [includePhrases, setIncludePhrases] = usePersistentState('includePhrases', false)
  const [phrases, setPhrases] = useState(null)
  const [preferNouns, setPreferNouns] = usePersistentState('preferNouns', true)
  const [nouns, setNouns] = useState(null)
  const [british, setBritish] = usePersistentState('british', false)
  const [dateMode, setDateMode] = usePersistentState('dateMode', false)
  const [month, setMonth] = usePersistentState('month', '')
  const [day, setDay] = usePersistentState('day', '')
  const dayInput = useRef(null)
  const stepDay = delta => {
    const next = stepDate(month, day, delta)
    setMonth(next.month)
    setDay(next.day)
  }
  const [expandedFor, setExpandedFor] = useState(null) // the digits "Show all" was clicked for
  const [rulesOpen, setRulesOpen] = useState(false)
  const newVersion = useUpdateCheck()
  const [updateDismissed, setUpdateDismissed] = useState(false)

  // Parse after the first paint so the page shows "Loading…" instead of a blank screen.
  useEffect(() => {
    const timer = setTimeout(() => setDict(createDictionary(cmudictText, knownWordsText)), 0)
    return () => clearTimeout(timer)
  }, [])

  // The phrase list is large, so it's only loaded and parsed once it's first wanted.
  useEffect(() => {
    if (!includePhrases || phrases) return
    let cancelled = false
    import('./dictionaries/phrases-with-pronunciation.txt?raw').then(module => {
      if (!cancelled) setPhrases(parsePhrases(module.default))
    })
    return () => {
      cancelled = true
    }
  }, [includePhrases, phrases])

  // Same for the noun list.
  useEffect(() => {
    if (!preferNouns || nouns) return
    let cancelled = false
    import('./dictionaries/nouns.txt?raw').then(module => {
      if (!cancelled) setNouns(parseNouns(module.default))
    })
    return () => {
      cancelled = true
    }
  }, [preferNouns, nouns])

  const loadingNote = [includePhrases && !phrases && 'phrases', preferNouns && !nouns && 'nouns']
    .filter(Boolean)
    .join(' and ')

  // What is searched for: the three digits, or in date mode the dateCode ('305', 'H05', ...)
  const monthValid = isValidMonth(month)
  const code = dateMode
    ? isValidDate(month, day) ? dateCode(Number(month), Number(day)) : null
    : digits.length === 3 ? digits : null
  // The sounds shown in the decode boxes, filled in as they are typed
  const decodeChars = dateMode
    ? [monthValid ? dateCode(Number(month), 0)[0] : undefined, ...(day === '' ? [] : day.padStart(2, '0'))]
    : [...digits]
  const showAltCode = dateMode ? codeAsDate : alt => alt

  const matches = useMemo(() => {
    if (!dict || !code) return null
    return findMatchingWords(code, dict, { commonOnly, british, date: dateMode, phrases: includePhrases ? phrases : null })
      .filter(m => !(hideAmbiguous && m.altDigits.length))
      .filter(m => !(preferNouns && nouns && !isNoun(nouns, m.word)))
      .sort(sortShortest ? shortestFirst : longestFirst)
  }, [dict, code, dateMode, sortShortest, commonOnly, british, hideAmbiguous, includePhrases, phrases, preferNouns, nouns])

  const closeRules = useCallback(() => setRulesOpen(false), [])

  const searchKey = `${dateMode ? 'date' : 'number'}:${code}`
  const showAll = expandedFor === searchKey
  const visible = matches && (showAll ? matches : matches.slice(0, PAGE_SIZE))

  return (
    <main className="app">
      {newVersion && !updateDismissed && (
        <div className="update-banner" role="status">
          <span>Version {newVersion} is available.</span>
          <button type="button" className="update-reload" onClick={() => location.reload()}>
            Reload
          </button>
          <button type="button" className="update-dismiss" onClick={() => setUpdateDismissed(true)} aria-label="Not now">
            ×
          </button>
        </div>
      )}
      <nav className="top-bar">
        <button
          type="button"
          className="rules-toggle"
          onClick={() => setRulesOpen(open => !open)}
          aria-expanded={rulesOpen}
          aria-controls="rules-sidebar"
        >
          ☰ Rules
        </button>
      </nav>
      <RulesSidebar open={rulesOpen} onClose={closeRules} />

      <header>
        <h1>The Bookend System</h1>
        <br></br>
        <p className="subtitle">
          {dateMode
            ? 'Enter a month and day to find words that encode the date.'
            : 'Enter a three-digit number to find words that encode it.'}
        </p>
      </header>

      <label className="mode-toggle" title="Months 1–10 open on the digit sounds (10 as 0), 11 on h and 12 on w">
        <input type="checkbox" checked={dateMode} onChange={e => setDateMode(e.target.checked)} />
        Date Mode
      </label>

      {dateMode ? (
        <div className="digits-row date-row">
          <input
            className="digits-input two-digit"
            type="text"
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            placeholder="MM"
            maxLength={2}
            value={month}
            onChange={e => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 2)
              if (!isMonthInput(v)) return
              setMonth(v)
              setDay(clampDay(day, v)) // e.g. 31 becomes 29 when the month changes to 2
              // Move on to the day once the month can't be extended (2-9, or two digits)
              if (v.length === 2 || Number(v) >= 2) dayInput.current?.focus()
            }}
            onKeyDown={e => { if (e.key === 'Enter') dayInput.current?.focus() }}
            aria-label="Month (1–12)"
            autoFocus
          />
          <span className="date-separator" aria-hidden="true">/</span>
          <button type="button" className="step-button" onClick={() => stepDay(-1)} aria-label="Previous day">
            −
          </button>
          <input
            ref={dayInput}
            className="digits-input two-digit"
            type="text"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            placeholder="DD"
            maxLength={2}
            value={day}
            onChange={e => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 2)
              if (isDayInput(v, month)) setDay(v)
            }}
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
            aria-label="Day"
          />
          <button type="button" className="step-button" onClick={() => stepDay(1)} aria-label="Next day">
            +
          </button>
        </div>
      ) : (
        <div className="digits-row">
          <button type="button" className="step-button" onClick={() => setDigits(stepDigits(digits, -1))} aria-label="Decrement">
            −
          </button>
          <input
            className="digits-input"
            type="text"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            placeholder="000"
            maxLength={3}
            value={digits}
            onChange={e => setDigits(e.target.value.replace(/\D/g, '').slice(0, 3))}
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
            aria-label="Three-digit number"
            autoFocus
          />
          <button type="button" className="step-button" onClick={() => setDigits(stepDigits(digits, 1))} aria-label="Increment">
            +
          </button>
        </div>
      )}

      <div className="decode">
        <DecodeCell digit={decodeChars[0]} role={dateMode ? 'Month' : 'Opens'} labels={dateMode ? monthConsonantLabels : consonantLabels} />
        <DecodeCell digit={decodeChars[1]} role={dateMode ? 'Day tens' : 'First vowel'} labels={vowelLabels} />
        <DecodeCell digit={decodeChars[2]} role={dateMode ? 'Day ones' : 'Closes'} labels={consonantLabels} />
      </div>

      <section className="results" aria-live="polite">
        {!dict && <p className="status">Loading dictionary…</p>}
        {dict && !matches && <p className="status">{dict.entries.length.toLocaleString()} pronunciations loaded.</p>}
        {matches && (
          <>
            <div className="results-bar">
              <span>
                {matches.length.toLocaleString()} matches
                {loadingNote && <span className="loading-note"> · loading {loadingNote}…</span>}
              </span>
              <div className="options">
                <label>
                  <input type="checkbox" checked={commonOnly} onChange={e => setCommonOnly(e.target.checked)} />
                  Hide names
                </label>
                <label>
                  <input type="checkbox" checked={hideAmbiguous} onChange={e => setHideAmbiguous(e.target.checked)} />
                  Hide ambiguous ★
                </label>
                <label>
                  <input type="checkbox" checked={sortShortest} onChange={e => setSortShortest(e.target.checked)} />
                  Shortest first
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={includePhrases}
                    onChange={e => setIncludePhrases(e.target.checked)}
                  />
                  Include multi-word phrases
                </label>
                <label>
                  <input type="checkbox" checked={preferNouns} onChange={e => setPreferNouns(e.target.checked)} />
                  Nouns only
                </label>
                <label title={'"or" (fork) counts as short o, like "aw" (law), instead of oh'}>
                  <input type="checkbox" checked={british} onChange={e => setBritish(e.target.checked)} />
                  British English
                </label>
              </div>
            </div>
            {matches.length === 0 && <p className="status">No matches found.</p>}
            <ul className="word-list">
              {visible.map(m => (
                <li key={`${m.word}\t${m.phonemes}`}>
                  <span className="word">
                    {m.word.toLowerCase()}
                    {m.altDigits.length > 0 && (
                      <span className="ambiguous" title={`Ambiguous: might also decode to ${m.altDigits.map(showAltCode).join(' or ')}`}>
                        ★ {m.altDigits.map(showAltCode).join(', ')}
                      </span>
                    )}
                  </span>
                  <span className="phonemes">{m.phonemes}</span>
                </li>
              ))}
            </ul>
            {visible.length < matches.length && (
              <button type="button" className="show-all" onClick={() => setExpandedFor(searchKey)}>
                Show all {matches.length.toLocaleString()}
              </button>
            )}
          </>
        )}
      </section>

      <footer className="credits">
        <details>
          <summary>
            Pronunciations from the CMU Pronouncing Dictionary, © 1993–2015 Carnegie Mellon University (BSD license)
          </summary>
          <pre>{cmudictLicense}</pre>
        </details>
        <p>
          Multi-word phrases from{' '}
          <a href="https://en.wiktionary.org/wiki/Category:English_multiword_terms" target="_blank" rel="noreferrer">
            Wiktionary
          </a>
          , available under{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
            CC BY-SA 4.0
          </a>
        </p>
        <details>
          <summary>Noun list from WordNet 3.1, © 2011 Princeton University (WordNet license)</summary>
          <pre>{wordnetLicense}</pre>
        </details>
        <p className="version">v{version}</p>
      </footer>
    </main>
  )
}

function DecodeCell({ digit, role, labels }) {
  return (
    <div className={`decode-cell${digit === undefined ? ' empty' : ''}`}>
      <span className="decode-role">{role}</span>
      <span className="decode-sound">{digit === undefined ? '—' : labels[digit]}</span>
    </div>
  )
}

export default App
