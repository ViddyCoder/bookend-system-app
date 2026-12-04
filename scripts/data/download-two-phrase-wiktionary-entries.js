// node scripts/data/download-two-phrase-wiktionary-entries.js
// Downloads every title in Wiktionary's "English multiword terms" category to
// raw-phrases.txt (next to this script). Next step: process-phrases.js.
import { writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const OUTPUT = join(dirname(fileURLToPath(import.meta.url)), 'raw-phrases.txt')

const base = 'https://en.wiktionary.org/w/api.php?action=query&format=json' +
  '&list=categorymembers&cmtitle=Category:English_multiword_terms' +
  '&cmnamespace=0&cmlimit=500&maxlag=5'
const headers = { 'User-Agent': 'phrase-list-script/1.0 (you@example.com)' }
const sleep = ms => new Promise(r => setTimeout(r, ms))

const titles = []
let cont = ''
let wait = 1000

while (true) {
  const res = await fetch(base + cont, { headers })
  const data = res.ok ? await res.json() : null

  if (!data || data.error) {
    const retry = Number(res.headers.get('retry-after')) * 1000 || wait
    console.log(`Slowed down (${data?.error?.code || res.status}), waiting ${retry / 1000}s`)
    await sleep(retry)
    wait = Math.min(wait * 2, 60000)
    continue
  }

  wait = 1000
  titles.push(...data.query.categorymembers.map(m => m.title))
  cont = data.continue ? '&cmcontinue=' + encodeURIComponent(data.continue.cmcontinue) : ''
  console.log(titles.length)
  writeFileSync(OUTPUT, titles.join('\n')) // save progress as it goes
  if (!cont) break
  await sleep(1000)
}

console.log('Done:', titles.length, 'phrases')