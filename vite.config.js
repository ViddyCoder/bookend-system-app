import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

const iconTypes = { '.ico': 'image/x-icon', '.png': 'image/png', '.svg': 'image/svg+xml' }

// In the build, replaces <link rel="icon" href="/src/..."> (and apple-touch-icon)
// with the file's contents as a data: URL, so the single-file page needs no
// separate icon file. In dev, Vite serves the file from /src as usual.
function inlineIcons() {
  return {
    name: 'inline-icons',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre', // before Vite turns the href into a separate asset file
      handler: html =>
        html.replace(
          /(<link\b[^>]*\brel="(?:icon|apple-touch-icon)"[^>]*\bhref=")(\/src\/[^"]+)"/g,
          (_, start, path) => {
            const type = iconTypes[extname(path)]
            if (!type) throw new Error(`inline-icons: unsupported icon type ${path}`)
            const data = readFileSync(fileURLToPath(new URL(`.${path}`, import.meta.url))).toString('base64')
            return `${start}data:${type};base64,${data}"`
          },
        ),
    },
  }
}

// Fills {{homepage}}, {{description}} and {{version}} in index.html from package.json,
// so the link-preview tags are set in one place.
function packageFields() {
  const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
  const escape = text => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return {
    name: 'package-fields',
    transformIndexHtml: {
      order: 'pre',
      handler: html =>
        html.replace(/\{\{(\w+)\}\}/g, (placeholder, field) => {
          if (!(field in pkg)) throw new Error(`package-fields: package.json has no "${field}" for ${placeholder}`)
          return escape(pkg[field])
        }),
    },
  }
}

// Renames the built index.html to `fileName` (the dev server still serves index.html),
// and writes a tiny index.html landing page in its place. The landing page has the
// same <head> tags (title, icon, link-preview tags) but none of the app, so link
// previews work in apps that won't read large pages (Signal for Android gives up
// on anything over 2 MB). Visitors are sent straight on to `fileName`.
// Listed after viteSingleFile so it works on the finished, all-in-one file.
function renameHtml(fileName) {
  return {
    name: 'rename-html',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html']
      if (!html) return
      delete bundle['index.html']
      this.emitFile({ type: 'asset', fileName, source: html.source })
      this.emitFile({ type: 'asset', fileName: 'index.html', source: landingPage(String(html.source), fileName) })
    },
  }
}

function landingPage(appHtml, appFile) {
  // Everything in <head> before the app's inlined script: the meta tags, title and icon
  const headStart = appHtml.indexOf('<head>') + '<head>'.length
  const scriptStart = appHtml.indexOf('<script', headStart)
  if (headStart < '<head>'.length || scriptStart < 0) throw new Error('rename-html: could not find the <head> tags')
  const headTags = appHtml.slice(headStart, scriptStart).trim()
  if (headTags.length > 100_000) throw new Error('rename-html: landing page <head> is unexpectedly large')

  // Redirect with JavaScript only: preview services don't run it, so they read
  // this small page; a meta refresh could send them on to the large one.
  return `<!doctype html>
<html lang="en">
  <head>
    ${headTags}
    <script>location.replace(${JSON.stringify(appFile)} + location.search + location.hash)</script>
  </head>
  <body>
    <p><a href="${appFile}">Open the app</a></p>
  </body>
</html>
`
}

// Writes version.json with the package.json version, so the installed app can
// tell when a newer version has been deployed (see src/useUpdateCheck.js).
function versionFile() {
  const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
  return {
    name: 'version-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version }) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Relative URLs, so files from public/ (manifest, icons, service worker)
  // resolve under the GitHub Pages subfolder
  base: './',
  plugins: [react(), packageFields(), viteSingleFile(), inlineIcons(), renameHtml('bookend-system.html'), versionFile()],
})
