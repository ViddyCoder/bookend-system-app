// Copies the version from package.json into README.md, between the
// <!-- version --> and <!-- /version --> markers.
// Runs automatically before `npm run build` and after `npm version <new version>`;
// can also be run by hand:
//   node scripts/sync-version.js
import { readFileSync, writeFileSync } from 'fs'

const root = new URL('../', import.meta.url)
const { version } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))
const readmeUrl = new URL('README.md', root)
const readme = readFileSync(readmeUrl, 'utf8')

const marker = /<!-- version -->.*?<!-- \/version -->/
if (!marker.test(readme)) throw new Error('README.md has no <!-- version --><!-- /version --> marker')

writeFileSync(readmeUrl, readme.replace(marker, `<!-- version -->v${version}<!-- /version -->`))
console.log(`README.md now shows v${version}`)
