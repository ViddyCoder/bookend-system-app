# The Bookend System

**Version:** <!-- version -->v1.1.1<!-- /version -->

A web app that finds words and phrases encoding three-digit numbers under the
Bookend System: the first digit is the first consonant sound, the second digit
the first vowel after it, and the third digit the final consonant sound. The
full rules are in [src/assets/bookend-system.md](src/assets/bookend-system.md)
and in the app's Rules panel.

Words are matched by pronunciation, not spelling, using the CMU Pronouncing
Dictionary.

## Running it

```sh
npm install
npm run dev      # development server at http://localhost:5173
npm test         # matching rules tests
npm run build    # dist/bookend-system.html (+ a small dist/index.html landing page)
```

To release a new version, change `version` in `package.json` (or run
`npm version 1.0.2 --no-git-tag-version` with the new number). `npm run build`
copies it to the top of this README; the app shows it at the bottom of the page.

The build is a single self-contained HTML file with the dictionaries built in,
so it works offline and can be opened directly on a phone or hosted as a static
file. The build also writes a 4 KB `index.html` with the same title and
link-preview tags, which forwards to the app. Share the site's root address so
apps that skip large pages (such as Signal) still show a preview.

### Installing on Android

The site is an installable web app. Open it in Chrome on Android and choose
**Install app** (or **Add to Home screen**) from the menu. It then opens in its
own window from the home screen and works offline. The files that make this
work are in `public/`, which the build copies into `dist/` unchanged:

- `manifest.webmanifest`: the app's name, start page and icons
- `icons/`: home-screen icons, drawn from the favicon design
- `sw.js`: a service worker that caches the app for offline use; it fetches
  from the network first, so new versions show up whenever the phone is online

The build also writes `dist/version.json`. While the installed app is open it
checks that file (on opening, on returning to the foreground and every 30
minutes) and, when a newer version has been deployed, shows a banner with a
**Reload** button.

## Data files

All in `src/dictionaries/`:

| File | What it is | How it's made |
|---|---|---|
| `cmudict.txt` | Word pronunciations | CMU Pronouncing Dictionary |
| `known-words.txt` | The cmudict words that are ordinary English words, used by "Hide names" | `npm run build:words` |
| `phrases-with-pronunciation.txt` | Multi-word phrases with pronunciations | `npm run build:phrases` |
| `nouns.txt` | Nouns, used by "Nouns only" | `node scripts/data/download-wordnet-nouns.js` |

The scripts that make these are in `scripts/data/`. The phrase pipeline runs in
three steps, each writing the next step's input next to the scripts:

1. `node scripts/data/download-two-phrase-wiktionary-entries.js` downloads
   Wiktionary's multiword terms to `raw-phrases.txt` (slow; only needed to
   refresh the list).
2. `process-phrases.js` filters them into `phrases.txt`.
3. `add-pronunciations.js` looks up each word in `cmudict.txt` and writes
   `src/dictionaries/phrases-with-pronunciation.txt`.

`npm run build:phrases` runs steps 2 and 3.

The matching rules (digit-to-sound mappings and ambiguity flags) are in
[src/bookend.js](src/bookend.js).

## Credits

- **Pronunciations:** the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict),
  © 1993–2015 Carnegie Mellon University, used under a BSD-style license. See
  [src/dictionaries/CMUDICT-LICENSE.txt](src/dictionaries/CMUDICT-LICENSE.txt).
  The pronunciations in `known-words.txt` and `phrases-with-pronunciation.txt`
  are derived from it.
- **Multi-word phrases:** from [Wiktionary](https://en.wiktionary.org/wiki/Category:English_multiword_terms),
  available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
  The phrase list in `phrases-with-pronunciation.txt` is shared under the same
  license.
- **Nouns:** `nouns.txt` lists the nouns in [WordNet 3.1](https://wordnet.princeton.edu/),
  © 2011 Princeton University, used under the WordNet license. See
  [src/dictionaries/WORDNET-LICENSE.txt](src/dictionaries/WORDNET-LICENSE.txt).
- **Name filtering:** `known-words.txt` is built by checking words against the
  en_US Hunspell dictionary from the [`dictionary-en`](https://github.com/wooorm/dictionaries)
  package (used at build time only; see that package for its license).
