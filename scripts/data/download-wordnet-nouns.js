// node scripts/data/download-wordnet-nouns.js
// Downloads Princeton WordNet 3.1 and writes every noun to src/dictionaries/nouns.txt,
// one per line, lowercase. Multi-word nouns use spaces ("time bomb"), so the
// list can tag phrases as well as single words. WordNet's license is saved as
// src/dictionaries/WORDNET-LICENSE.txt, since copies must carry its notice.
import { Buffer } from 'buffer'
import { mkdirSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { gunzipSync } from 'zlib'

const SOURCE = 'https://wordnetcode.princeton.edu/wn3.1.dict.tar.gz'
const outDir = join(dirname(fileURLToPath(import.meta.url)), '../../src/dictionaries')

// Reads the files out of a .tar archive: { 'dict/index.noun': Buffer, ... }
function readTar(buffer) {
  const files = {}
  for (let offset = 0; offset + 512 <= buffer.length; ) {
    const header = buffer.subarray(offset, offset + 512)
    const field = (start, length) => header.toString('latin1', start, start + length).replace(/\0.*$/s, '')
    const name = field(0, 100)
    if (!name) break // two empty blocks end the archive
    const prefix = field(345, 155)
    const size = parseInt(field(124, 12).trim(), 8) || 0
    const type = field(156, 1)
    const path = prefix ? `${prefix}/${name}` : name
    if (type === '0' || type === '') files[path] = buffer.subarray(offset + 512, offset + 512 + size)
    offset += 512 + Math.ceil(size / 512) * 512
  }
  return files
}

console.log(`Downloading ${SOURCE}`)
const res = await fetch(SOURCE)
if (!res.ok) throw new Error(`Download failed: ${res.status} ${res.statusText}`)
const files = readTar(gunzipSync(Buffer.from(await res.arrayBuffer())))

const findFile = name => Object.entries(files).find(([path]) => path.split('/').pop() === name)?.[1]
const indexNoun = findFile('index.noun')
if (!indexNoun) throw new Error('index.noun not found in the archive')

// index.noun starts with the license, as numbered lines indented by two spaces
// ("  14 WordNet 3.1 Copyright ..."). Every other line starts with a noun,
// e.g. "time_bomb n 1 1 @ 1 0 04459762".
const nouns = new Set()
const licenseLines = []
for (const line of indexNoun.toString('utf8').split('\n')) {
  if (line.startsWith('  ')) licenseLines.push(line.replace(/^ {2}\d+ ?/, '').trimEnd())
  else if (line) nouns.add(line.split(' ')[0].replace(/_/g, ' '))
}

mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, 'nouns.txt'), [...nouns].sort().join('\n'))
console.log(`Wrote ${nouns.size} nouns to src/dictionaries/nouns.txt`)

const license = [
  'License for nouns.txt, which lists the nouns in WordNet 3.1',
  '(https://wordnet.princeton.edu/). The license below is copied verbatim from',
  "the header of WordNet's dict/index.noun.",
  '',
  '-'.repeat(80),
  '',
  ...licenseLines,
].join('\n')
writeFileSync(join(outDir, 'WORDNET-LICENSE.txt'), license + '\n')
console.log('Wrote src/dictionaries/WORDNET-LICENSE.txt')
