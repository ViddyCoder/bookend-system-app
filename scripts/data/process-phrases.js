// node scripts/data/process-phrases.js
// Filters raw-phrases.txt into phrases.txt (both next to this script).
// Next step: add-pronunciations.js.
import { readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const dir = dirname(fileURLToPath(import.meta.url))

// Only lowercase a-z, hyphen, space, and é
const allowed = /^[a-z\- é]+$/
// Starts with a hyphen or space
const badStart = /^[- ]/
// Starts with a single-character word, e.g. "a ..." or "i ..."
const singleCharStart = /^[a-zé] /

const lines = readFileSync(join(dir, 'raw-phrases.txt'), 'utf8')
  .split(/\r?\n/)
  .map(line => line.normalize('NFC')) // NFC turns e + combining accent into a single é
  .filter(line => line && allowed.test(line) && !badStart.test(line) && !singleCharStart.test(line))

writeFileSync(join(dir, 'phrases.txt'), lines.join('\n'))
console.log(`Kept ${lines.length} phrases`)
