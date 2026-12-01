import { buildPdf, pdfFilename } from '../server/pdf.mjs'

export const config = {
  api: {
    bodyParser: { sizeLimit: '6mb' }
  }
}

const json = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    return res.end()
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' })

  try {
    let payload = req.body
    if (typeof payload === 'string') payload = JSON.parse(payload || '{}')
    if (!payload || !payload.id) return json(res, 400, { error: 'Missing authorization id' })

    const started = Date.now()
    const pdf = await buildPdf(payload)
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename="${pdfFilename(payload)}"`)
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-PDF-Engine', 'chromium-puppeteer')
    res.setHeader('X-PDF-Duration-Ms', String(Date.now() - started))
    return res.end(pdf)
  } catch (error) {
    console.error('[CODE212] chromium pdf failed', error)
    return json(res, 500, { error: error?.message || String(error) })
  }
}
