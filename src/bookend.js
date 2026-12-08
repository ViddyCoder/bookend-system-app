// Port of bookend.py: digit -> ARPABET mappings, dictionary parsing and matching.

// Opening consonant (first digit). Regex fragments, not literal strings.
const consonantMap = {
  0: String.raw`(?:S|Z)`,
  1: String.raw`(?:T|D|DH)`,
  2: String.raw`(?:N)`,
  3: String.raw`(?:M)`,
  4: String.raw`(?:R|ER[0-2]?)`,
  5: String.raw`(?:L)`,
  6: String.raw`(?:CH|JH|SH|ZH)`,
  7: String.raw`(?:K|G)`,
  8: String.raw`(?:F|V)`,
  9: String.raw`(?:P|B)`,
}

// Closing consonant (third digit).
const endConsonantMap = {
  0: String.raw`(?:S|Z)`,
  1: String.raw`(?:T|D|DH)`,
  2: String.raw`(?:N)`,
  3: String.raw`(?:M(?:\s+B)?)`,
  4: String.raw`(?:R|ER[0-2]?)`,
  5: String.raw`(?:L)`,
  6: String.raw`(?:CH|JH|SH|ZH)`,
  7: String.raw`(?:K|G)`,
  8: String.raw`(?:F|V)`,
  9: String.raw`(?:P|B)`,
}

// First vowel (second digit). CMUdict stress markers are 0-2.
// CMUdict writes both "or" (fork: F AO1 R K) and "aw" (law: L AO1) as AO.
// In American English "or" sounds like "oh" + r, so AO before R counts as oh
// and any other AO as short o. In British English "or" and "aw" are the same
// vowel, so every AO counts as short o (see britishVowelMap).
const vowelMap = {
  0: String.raw`(?:OW[0-2]?|AO[0-2]?(?=\s+R\b))`, // oh, incl. "or"
  1: String.raw`(?:AH[0-2]?|AX[0-2]?)`, // uh
  2: String.raw`(?:UW[0-2]?)`, // ooh
  3: String.raw`(?:IY[0-2]?)`, // ee
  4: String.raw`(?:AE[0-2]?)`, // short a
  5: String.raw`(?:AY[0-2]?)`, // eye
  6: String.raw`(?:IH[0-2]?)`, // short i
  7: String.raw`(?:EH[0-2]?)`, // short e
  8: String.raw`(?:EY[0-2]?)`, // ay
  9: String.raw`(?:AA[0-2]?|AO[0-2]?(?!\s+R\b))`, // short o, incl. "aw" but not "or"
}

const britishVowelMap = {
  ...vowelMap,
  0: String.raw`(?:OW[0-2]?)`, // oh
  9: String.raw`(?:AA[0-2]?|AO[0-2]?)`, // short o, incl. "aw" and "or"
}

// HH and W count as "transparent", like vowels.
const ANY_VOWEL_MID = String.raw`(?:AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW|AX|HH|W)[0-2]?`
const ANY_VOWEL = String.raw`(?:AA|AE|AH|AO|AW|AY|EH|EY|IH|IY|OW|OY|UH|UW|AX|HH|W)[0-2]?`
// In date mode H and W open months 11 and 12, so they are not skipped at the start.
const VOWEL_ONLY = String.raw`(?:AA|AE|AH|AO|AW|AY|EH|EY|IH|IY|OW|OY|UH|UW|AX)[0-2]?`

// Date mode: the month is the opening consonant. Months 1-9 use the digit
// mapping, 10 uses 0, and 11 and 12 open on H and W.
const monthConsonantMap = { ...consonantMap, H: String.raw`(?:HH)`, W: String.raw`(?:W)` }

// Human-readable labels, from bookend-system.md
export const consonantLabels = ['s / z', 't / d', 'n', 'm', 'r', 'l', 'sh / ch / j', 'k / g', 'f / v', 'p / b']
export const vowelLabels = ['oh', 'uh', 'ooh', 'ee', 'short a', 'eye', 'short i', 'short e', 'ay', 'short o']
export const monthConsonantLabels = { ...consonantLabels, H: 'h', W: 'w' }

/**
 * The code a date is searched as: month sound, then the day as two digits.
 * 3/5 -> '305', 10/31 -> '031', 11/5 -> 'H05', 12/25 -> 'W25'.
 */
export function dateCode(month, day) {
  if (!(month >= 1 && month <= 12)) throw new Error('Month must be 1-12.')
  if (!(day >= 0 && day <= 31)) throw new Error('Day must be 0-31.')
  const opening = month === 11 ? 'H' : month === 12 ? 'W' : String(month % 10)
  return opening + String(day).padStart(2, '0')
}

const isDate = code => Number(code.slice(1)) <= 31

/** Parses a CMU-style dictionary into [{ word, phonemes }]. */
export function parseDictionary(text) {
  const entries = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith(';;;')) continue
    const parts = line.split(/\s+/)
    if (parts.length < 2) continue
    // Alternate pronunciations look like WORD(2); strip the suffix.
    const word = parts[0].replace(/\(\d+\)$/, '')
    entries.push({ word, phonemes: parts.slice(1).join(' ') })
  }
  return entries
}

/**
 * With date, `digits` is a dateCode: its first character may be H or W, and
 * a leading H or W is no longer skipped, so it only opens months 11 and 12.
 */
export function buildPhoneticRegex(digits, { british = false, date = false } = {}) {
  if (date) {
    if (!/^[0-9HW]\d\d$/.test(digits)) throw new Error('Input must be a date code such as 305 or H05.')
  } else if (!/^\d{3}$/.test(digits)) throw new Error('Input must be exactly 3 digits.')

  const c1 = (date ? monthConsonantMap : consonantMap)[digits[0]]
  const v = (british ? britishVowelMap : vowelMap)[digits[1]]
  const c2 = endConsonantMap[digits[2]]

  const consonant = String.raw`(?!${ANY_VOWEL_MID}\b)[A-Z0-2]+`
  const ending =
    String.raw`(?:\s+[A-Z0-2]+)*` + // anything else
    String.raw`\s+${c2}` + // final consonant
    String.raw`(?:\s+${ANY_VOWEL})*$` // trailing vowels

  // Skip any leading vowels, H and W; then the first consonant, any more
  // consonants, and the first vowel after it.
  // enzyme: EH skipped, N + AY + M -> 253.  habit: HH AE skipped, B + AH + T -> 911
  // The first vowel is captured (group 1) so ambiguous vowels can be flagged.
  const skipped = date ? VOWEL_ONLY : ANY_VOWEL
  const opening = String.raw`^(?:${skipped}\s+)*${c1}(?:\s+${consonant})*\s+(${v})`

  return new RegExp(opening + ending)
}

// Unstressed "uh" and short i are easily confused (habit: hab-uht or hab-it?),
// so a word whose encoded vowel is one of these may also decode with the other.
const ambiguousVowelDigit = { AH0: '6', IH0: '1' }

// The other numbers an ambiguous word might decode to, e.g. habit (911) -> ['961'].
function alternativeNumbers(digits, encodedVowel) {
  const altVowel = ambiguousVowelDigit[encodedVowel]
  return altVowel ? [digits[0] + altVowel + digits[2]] : []
}

// cats -> cat, boxes -> box, babies -> baby (words are uppercase)
// Only real English words count as base forms; CMUdict alone also holds names
// and acronyms (COMPAS would make COMPASS look like a plural).
function hasBaseForm(word, knownWords) {
  const candidates = [word.slice(0, -1), word.slice(0, -2), word.slice(0, -3) + 'Y']
  return candidates.some(c => knownWords.has(c))
}

// Adding S never makes a word ending in SS (compass, glass, boss).
const looksPlural = word => word.endsWith('S') && !word.endsWith('SS')

/**
 * Finds every dictionary entry matching the 3 digits, one per word.
 * `dict` is { entries, knownWords } as returned by createDictionary.
 * With commonOnly, words not in the English word list (mostly names) are dropped.
 * Each match is { word, phonemes, altDigits }; altDigits lists the other numbers
 * an ambiguous word might decode to (empty if unambiguous).
 * `phrases` (from parsePhrases) adds multi-word phrases to the search. They come
 * from a curated lowercase word list, so the name and plural filters don't apply.
 * With british, "or" counts as short o instead of oh (see vowelMap).
 * With date, `digits` is a dateCode (see buildPhoneticRegex), and only
 * alternatives that are also dates (day 31 or less) count as ambiguous.
 */
export function findMatchingWords(digits, dict, { commonOnly = true, phrases = null, british = false, date = false } = {}) {
  const pattern = buildPhoneticRegex(digits, { british, date })
  const alternatives = vowel => {
    const alts = alternativeNumbers(digits, vowel)
    return date ? alts.filter(isDate) : alts
  }
  const seen = new Set()
  const matches = []

  for (const entry of dict.entries) {
    const { word } = entry
    if (seen.has(word)) continue // alternate pronunciation of a word already matched
    if (commonOnly && !dict.knownWords.has(word)) continue
    const match = pattern.exec(entry.phonemes)
    if (!match) continue
    if (word.endsWith('ED') && hasBaseForm(word, dict.knownWords)) continue
    if (looksPlural(word) && hasBaseForm(word, dict.knownWords)) continue
    seen.add(word)
    matches.push({ ...entry, altDigits: alternatives(match[1]) })
  }

  for (const entry of phrases ?? []) {
    const match = pattern.exec(entry.phonemes)
    if (match) matches.push({ ...entry, altDigits: alternatives(match[1]) })
  }

  return matches
}

/** Parses nouns.txt (one lowercase noun per line) into a Set. */
export function parseNouns(text) {
  return new Set(text.split(/\r?\n/).filter(Boolean))
}

/** Whether a word or phrase is in the noun list ("one-time" also checks "one time"). */
export function isNoun(nouns, word) {
  const lower = word.toLowerCase()
  return nouns.has(lower) || nouns.has(lower.replace(/-/g, ' '))
}

/** Parses phrases-with-pronunciation.txt ("phrase<TAB>phonemes" per line). */
export function parsePhrases(text) {
  const phrases = []
  for (const line of text.split(/\r?\n/)) {
    const [word, phonemes] = line.split('\t')
    if (word && phonemes) phrases.push({ word, phonemes: phonemes.trim() })
  }
  return phrases
}

const byText = (a, b) => (a.word < b.word ? -1 : a.word > b.word ? 1 : 0)
export const longestFirst = (a, b) => b.word.length - a.word.length || byText(a, b)
export const shortestFirst = (a, b) => a.word.length - b.word.length || byText(a, b)

/** Builds the dictionary from the text of cmudict.txt and known-words.txt. */
export function createDictionary(dictText, knownText) {
  const entries = parseDictionary(dictText)
  return {
    entries,
    knownWords: new Set(knownText.split(/\r?\n/)),
  }
}
