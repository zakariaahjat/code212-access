import { buildPdf, pdfFilename } from '../server/pdf.mjs'

const json = (res, status, body) => {
  res.status(status)
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.end(JSON.stringify(body))
}

const asText = v => String(v || '').trim()

async function sendEmail(payload, pdfBuffer) {
  const key = process.env.RESEND_API_KEY
  const from = process.env.MAIL_FROM || process.env.RESEND_FROM
  const to = asText(payload.to)
  if (!key || !from || !to) return { skipped: true, reason: 'email_not_configured' }
  const subject = asText(payload.subject) || `CODE 212 - Demande valide ${asText(payload.requestId)}`
  const message = asText(payload.message) || 'Votre demande est valide.'
  const filename = pdfFilename(payload.pdf || { id: payload.authorizationId || 'authorization', lang: payload.lang || 'fr' })
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text: message,
      attachments: pdfBuffer ? [{ filename, content: Buffer.from(pdfBuffer).toString('base64') }] : []
    })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.message || data?.error || `Resend HTTP ${res.status}`)
  return { ok: true, id: data?.id || null }
}

async function sendWhatsApp(payload) {
  const token = process.env.WHATSAPP_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
  const to = asText(payload.phone).replace(/[^0-9]/g, '')
  if (!token || !phoneNumberId || !to) return { skipped: true, reason: 'whatsapp_not_configured' }
  const message = asText(payload.message) || 'Votre demande est valide.'
  const url = `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: message } })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error?.message || `WhatsApp HTTP ${res.status}`)
  return { ok: true, id: data?.messages?.[0]?.id || null }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    return res.status(204).end()
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' })
  try {
    const payload = req.body && typeof req.body === 'object' ? req.body : JSON.parse(req.body || '{}')
    const requestId = asText(payload.requestId)
    const authorizationId = asText(payload.authorizationId)
    if (!requestId || !authorizationId) return json(res, 400, { error: 'Missing requestId or authorizationId' })

    let pdfBuffer = null
    if (payload.pdf && payload.pdf.id) {
      try { pdfBuffer = await buildPdf(payload.pdf) } catch (e) { console.error('[notify] pdf build failed', e) }
    }

    const results = {}
    try { results.email = await sendEmail(payload, pdfBuffer) } catch (e) { results.email = { ok: false, error: e?.message || String(e) } }
    try { results.whatsapp = await sendWhatsApp(payload, pdfBuffer) } catch (e) { results.whatsapp = { ok: false, error: e?.message || String(e) } }

    const sent = !!(results.email?.ok || results.whatsapp?.ok)
    const configured = !(results.email?.skipped && results.whatsapp?.skipped)
    return json(res, sent || !configured ? 200 : 502, { ok: sent, configured, results })
  } catch (error) {
    console.error('[notify] failed', error)
    return json(res, 500, { error: error?.message || String(error) })
  }
}
