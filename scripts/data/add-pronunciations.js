// node scripts/data/add-pronunciations.js
// Reads phrases.txt and writes the app's src/dictionaries/phrases-with-pronunciation.txt,
// looking up each word's pronunciation in cmudict.txt.
//
// Output, one phrase per line, phrase and pronunciation separated by a TAB:
//   slag heap<TAB>S L AE1 G HH IY1 P
// The words' phonemes are joined into one continuous sequence, so the phrase
// reads like a single long word to the bookend matcher.
//
// Phrases with any word missing from cmudict are skipped. Only each word's
// first (main) pronunciation is used.
import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const dir = dirname(fileURLToPath(import.meta.url))
const CMUDICT = join(dir, '../../src/dictionaries/cmudict.txt')
const PHRASES = join(dir, 'phrases.txt')
const OUTPUT = join(dir, '../../src/dictionaries/phrases-with-pronunciation.txt')

// WORD -> first pronunciation
const pronunciations = new Map()
for (const line of readFileSync(CMUDICT, 'utf8').split(/\r?\n/)) {
  const [word, ...phonemes] = line.trim().split(/\s+/)
  if (!word || word.startsWith(';;;') || !phonemes.length) continue
  const key = word.replace(/\(\d+\)$/, '').normalize('NFC')
  if (!pronunciations.has(key)) pronunciations.set(key, phonemes.join(' '))
}

const stripAccents = s => s.normalize('NFD').replace(/\p{Mark}/gu, '').normalize('NFC')

// One word (may contain hyphens): try it whole, without accents, then part by part.
function lookUpWord(word) {
  const upper = word.toUpperCase()
  const found = pronunciations.get(upper) ?? pronunciations.get(stripAccents(upper))
  if (found) return found
  if (!word.includes('-')) return null
  const parts = word.split('-').filter(Boolean).map(lookUpWord)
  return parts.length && parts.every(Boolean) ? parts.join(' ') : null
}

const output = []
const missingWords = new Map() // word -> how many phrases it blocked
let skipped = 0

for (const phrase of readFileSync(PHRASES, 'utf8').split(/\r?\n/)) {
  if (!phrase) continue
  const words = phrase.normalize('NFC').split(' ').filter(Boolean)
  const looked = words.map(lookUpWord)
  if (looked.every(Boolean)) {
    output.push(`${phrase}\t${looked.join(' ')}`)
  } else {
    skipped++
    words.forEach((w, i) => !looked[i] && missingWords.set(w, (missingWords.get(w) ?? 0) + 1))
  }
}

writeFileSync(OUTPUT, output.join('\n'))
console.log(`Wrote ${output.length} phrases, skipped ${skipped} with words not in cmudict`)
const top = [...missingWords].sort((a, b) => b[1] - a[1]).slice(0, 15)
console.log('Most common missing words:', top.map(([w, n]) => `${w} (${n})`).join(', '))
