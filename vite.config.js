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

// Renames the built index.html (the dev server still serves index.html).
// Listed after viteSingleFile so it renames the finished, all-in-one file.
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
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), packageFields(), viteSingleFile(), inlineIcons(), renameHtml('bookend-system.html')],
})
