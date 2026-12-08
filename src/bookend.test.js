// npm test  (uses Node's built-in test runner)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  createDictionary,
  dateCode,
  findMatchingWords,
  isNoun,
  parseNouns,
  parsePhrases,
} from './bookend.js'

const dictDir = new URL('./dictionaries/', import.meta.url)
const dict = createDictionary(
  readFileSync(new URL('cmudict.txt', dictDir), 'utf8'),
  readFileSync(new URL('known-words.txt', dictDir), 'utf8'),
)

const find = (digits, word, opts) => findMatchingWords(digits, dict, opts).find(m => m.word === word)

function assertEncodes(digits, words, opts) {
  for (const word of words) assert.ok(find(digits, word, opts), `${word} should encode ${digits}`)
}

function assertNotEncodes(digits, words, opts) {
  for (const word of words) assert.ok(!find(digits, word, opts), `${word} should not encode ${digits}`)
}

test('worked examples from bookend-system.md', () => {
  assertEncodes('601', ['SHOWBOAT'])
  assertEncodes('442', ['RAN', 'RATTAN'])
  assertEncodes('472', ['WREN'])
  assertEncodes('955', ['BILE', 'PILE', 'BIBLE', 'BICYCLE'])
  assertEncodes('387', ['MAKE'])
  assertEncodes('153', ['DIME', 'TIME'])
  assertEncodes('233', ['HONEYCOMB'])
})

test('leading vowels, H and W are skipped; first vowel after the first consonant counts', () => {
  assertEncodes('253', ['ENZYME'])
  assertEncodes('911', ['HABIT', 'ABBOT'])
  assertNotEncodes('941', ['HABIT'])
  assertNotEncodes('273', ['ENZYME'])
})

test('"or" counts as oh; "aw" counts as short o', () => {
  assertEncodes('003', ['SORGHUM'])
  assertNotEncodes('093', ['SORGHUM'])
  assertEncodes('800', ['FORCE'])
  assertNotEncodes('890', ['FORCE'])
  assertEncodes('597', ['LOG']) // L AO1 G: no R, stays short o
  assertNotEncodes('507', ['LOG'])
})

test('British English: "or" counts as short o, like "aw"', () => {
  const british = { british: true }
  assert.ok(find('093', 'SORGHUM', british))
  assert.ok(!find('003', 'SORGHUM', british))
  assert.ok(find('597', 'LOG', british))
})

test('closing consonant is the final consonant sound', () => {
  assertEncodes('971', ['BEST']) // st closes on t
  assertNotEncodes('970', ['BEST'])
  assertEncodes('471', ['RENT']) // nt closes on t
  assertNotEncodes('478', ['RENT'])
  assertNotEncodes('970', ['BET'])
})

test('plurals and past tenses of other entries are hidden', () => {
  assertNotEncodes('910', ['BABIES'])
})

test('words ending in SS are not mistaken for plurals', () => {
  assertEncodes('710', ['COMPASS']) // CMUdict also has COMPAS, a name
})

test('Hide names drops proper names', () => {
  assertNotEncodes('601', ['GIOVANNETTI'])
  assertEncodes('601', ['GIOVANNETTI'], { commonOnly: false })
})

test('each word appears once, even with several pronunciations', () => {
  const words = findMatchingWords('153', dict, { commonOnly: false }).map(m => m.word)
  assert.equal(words.length, new Set(words).size)
})

test('ambiguous vowels are flagged with the alternative number', () => {
  assert.ok(find('911', 'HABIT').altDigits.includes('961'))
  assert.deepEqual(find('601', 'SHOWBOAT').altDigits, [])
  assert.deepEqual(find('153', 'TIME').altDigits, [])
})

test('multi-word phrases are included only when passed in', () => {
  const phrases = parsePhrases(readFileSync(new URL('phrases-with-pronunciation.txt', dictDir), 'utf8'))
  assert.ok(find('153', 'time bomb', { phrases }), 'time bomb should encode 153') // example from bookend-system.md
  assert.ok(find('442', 'slag heap', { phrases }) === undefined) // s + l… opens on 0, not 4
  assert.ok(find('009', 'slag heap', { phrases }) === undefined)
  assert.ok(find('049', 'slag heap', { phrases }), 'slag heap should encode 049')
  assert.ok(!find('153', 'time bomb'), 'phrases are off by default')
})

test('noun list recognises nouns in words and phrases', () => {
  const nouns = parseNouns(readFileSync(new URL('nouns.txt', dictDir), 'utf8'))
  assert.ok(isNoun(nouns, 'HABIT'))
  assert.ok(isNoun(nouns, 'time bomb'))
  assert.ok(!isNoun(nouns, 'QUICKLY'))
  assert.ok(!isNoun(nouns, 'HAPPY'))
})

test('README shows the version from package.json (run: node scripts/sync-version.js)', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  assert.ok(readme.includes(`<!-- version -->v${version}<!-- /version -->`))
})

test('a closing "st" is not flagged as ambiguous', () => {
  assert.deepEqual(find('971', 'BEST').altDigits, [])
})

test('dateCode: months 1-10 use the digit mapping, 11 and 12 open on H and W', () => {
  assert.equal(dateCode(3, 5), '305')
  assert.equal(dateCode(10, 31), '031')
  assert.equal(dateCode(11, 0), 'H00')
  assert.equal(dateCode(12, 25), 'W25')
  assert.throws(() => dateCode(13, 1))
  assert.throws(() => dateCode(1, 32))
})

test('date mode: H and W open months 11 and 12 and are no longer skipped', () => {
  const date = { date: true }
  assert.ok(find('H00', 'HOSE', date), 'hose should encode 11/00')
  assert.ok(find('H05', 'HOTEL', date), 'hotel should encode 11/05')
  assert.ok(find('W31', 'WHEAT', date), 'wheat should encode 12/31')
  // Normal mode skips the H of habit (911); in date mode it opens month 11
  assert.ok(find('911', 'HABIT'))
  assert.ok(!find('911', 'HABIT', date))
  assert.ok(find('911', 'ABBOT', date), 'leading vowels are still skipped')
  assert.ok(!find('233', 'HONEYCOMB', date)) // 233 in normal mode
})

test('date mode: alternatives that are not dates are not ambiguous', () => {
  assert.deepEqual(find('911', 'ABBOT', { date: true }).altDigits, []) // 9/61 is not a date
  assert.ok(find('911', 'ABBOT').altDigits.includes('961'))
})
