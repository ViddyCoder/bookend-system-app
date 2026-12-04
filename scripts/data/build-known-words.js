// npm run build:words
// Writes src/dictionaries/known-words.txt: the cmudict words that are real
// lowercase English words according to the en_US Hunspell dictionary. Proper
// names (Giovannetti, Paris) fail because Hunspell only accepts them capitalized.
import { readFileSync, writeFileSync } from 'fs'
import nspell from 'nspell'
import dictionary from 'dictionary-en'

const dictDir = new URL('../../src/dictionaries/', import.meta.url)
const spell = nspell(dictionary)

const words = new Set()
for (const line of readFileSync(new URL('cmudict.txt', dictDir), 'utf8').split('\n')) {
  const word = line.trim().split(/\s+/)[0]?.replace(/\(\d+\)$/, '')
  if (!word || word.startsWith(';;;')) continue
  // Hyphenated words: every part must be a known word
  if (word.toLowerCase().split('-').every(part => part && spell.correct(part))) words.add(word)
}

writeFileSync(new URL('known-words.txt', dictDir), [...words].join('\n'))
console.log(`Kept ${words.size} known words`)
