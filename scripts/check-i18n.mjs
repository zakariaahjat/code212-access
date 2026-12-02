// Validate the EN/FR/AR dictionaries shipped with both runtimes.
// - every language must expose the same key set for the shared EXTRA block
// - the React mirror must match the vanilla EXTRA key set
// - French and Arabic must not be missing keys that English has
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function extract(source, marker) {
  const start = source.indexOf(marker)
  if (start < 0) throw new Error('missing ' + marker)
  const open = source.indexOf('{', start)
  let depth = 0, quote = '', esc = false
  for (let i = open; i < source.length; i++) {
    const ch = source[i]
    if (quote) {
      if (esc) esc = false
      else if (ch === '\\') esc = true
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") { quote = ch; continue }
    if (ch === '{') depth++
    else if (ch === '}') { depth--; if (!depth) return source.slice(open, i + 1) }
  }
  throw new Error('unterminated ' + marker)
}

function load(file, marker) {
  const src = readFileSync(join(root, file), 'utf8')
  return Function('return (' + extract(src, marker) + ')')()
}

const dict = load('js/i18n.js', 'const DICT =')
const extra = load('js/i18n.js', 'const EXTRA =')
const reactExtra = load('apps/react/src/lib/i18n.jsx', 'const EXTRA =')

const problems = []
const keys = o => Object.keys(o || {}).sort()
const same = (a, b) => a.length === b.length && a.every((k, i) => k === b[i])

const extraKeys = keys(extra.en)
for (const l of ['fr', 'ar']) {
  const k = keys(extra[l])
  if (!same(extraKeys, k)) {
    const missing = extraKeys.filter(x => !k.includes(x))
    const gap = k.filter(x => !extraKeys.includes(x))
    problems.push(`EXTRA ${l}: ${missing.length} missing, ${gap.length} unexpected${missing.length ? ' — ' + missing.slice(0, 8).join(' | ') : ''}`)
  }
}
for (const l of ['en', 'fr', 'ar']) {
  if (!same(keys(reactExtra[l]), keys(extra[l]))) problems.push(`React EXTRA ${l} differs from vanilla`)
}

const en = keys(dict.en)
for (const l of ['fr', 'ar']) {
  const k = new Set(keys(dict[l]))
  const missing = en.filter(x => !k.has(x))
  if (missing.length) problems.push(`DICT ${l}: ${missing.length} English keys without a translation${missing.length ? ' — ' + missing.slice(0, 8).join(' | ') : ''}`)
}

const counts = {}
for (const l of ['en', 'fr', 'ar']) counts[l] = { dict: keys(dict[l]).length, extra: keys(extra[l]).length }
console.log('i18n dictionaries', JSON.stringify(counts))
if (problems.length) {
  console.error('i18n check failed:\n - ' + problems.join('\n - '))
  process.exit(1)
}
console.log('i18n check passed: EN/FR/AR key sets are aligned in both runtimes.')
