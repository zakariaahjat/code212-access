// Minimal static file server for local QA and Playwright (works on Windows, macOS and CI).
// It also exposes /api/pdf through the same Chromium renderer used in production,
// so Arabic PDFs are correctly shaped during local development.
import http from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'
import { buildPdf, pdfFilename } from '../server/pdf.mjs'
import notifyHandler from '../api/notify.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const port = Number(process.env.PORT || 4173)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8'
}

const json = (res, status, body) => {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type'
  })
  res.end(payload)
}

async function handlePdf(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type'
    })
    return res.end()
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' })

  try {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    let payload = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
    if (!payload || !payload.id) return json(res, 400, { error: 'Missing authorization id' })

    const started = Date.now()
    const pdf = await buildPdf(payload)
    res.writeHead(200, {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${pdfFilename(payload)}"`,
      'content-length': pdf.length,
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type',
      'x-pdf-engine': 'chromium-puppeteer',
      'x-pdf-duration-ms': String(Date.now() - started)
    })
    return res.end(pdf)
  } catch (error) {
    console.error('[CODE212] local chromium pdf failed', error)
    return json(res, 500, { error: error?.message || String(error) })
  }
}

http.createServer(async (req, res) => {
  let path = decodeURIComponent((req.url || '/').split('?')[0])
  if (path === '/api/pdf' || path === '/api/pdf/') return handlePdf(req, res)
  if (path === '/api/notify' || path === '/api/notify/') {
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'Content-Type' }); return res.end() }
    if (req.method !== 'POST') { res.writeHead(405, {'content-type':'application/json'}); return res.end(JSON.stringify({error:'Method not allowed'})) }
    const chunks=[]; for await (const c of req) chunks.push(c);
    try{ req.body = JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}') }catch{ req.body = {} }
    res.status = (code)=>{ res.statusCode=code; return res }
    res.setHeader = res.setHeader.bind(res)
    res.json = (body)=>{ const payload=JSON.stringify(body); if(!res.getHeader('content-type')) res.setHeader('content-type','application/json; charset=utf-8'); res.end(payload); return res }
    return notifyHandler(req,res)
  }
  if (path === '/' || path.endsWith('/')) path += 'index.html'
  const file = normalize(join(root, path))
  if (!file.startsWith(root + sep) && file !== root) { res.writeHead(403).end('Forbidden'); return }
  try {
    const stat = statSync(file)
    if (!stat.isFile()) throw new Error('not a file')
    res.writeHead(200, { 'content-type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' })
    if (req.method === 'HEAD') return res.end()
    createReadStream(file).pipe(res)
  } catch (e) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log('CODE 212 QA server → http://127.0.0.1:' + port))
