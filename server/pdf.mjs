import { readFile, stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FONT_REGULAR = path.join(ROOT, 'assets/fonts/NotoNaskhArabic-Regular.ttf')
const FONT_BOLD = path.join(ROOT, 'assets/fonts/NotoNaskhArabic-Bold.ttf')

let browserPromise = null

/* Demo handwritten signatures (paths traced in a 240x120 box). */
const SIG_PATHS = {
  director: ['M16 86c8-22 18-44 30-46 9-1 8 13 1 24-8 12-16 23-10 24 8 1 20-23 34-31 10-6 17-3 17 7 0 11-10 19-17 15-5-3 1-15 12-21 15-8 29-9 38-2 7 6 2 15-5 17-5 2-5-6 3-13 10-9 24-13 36-9 9 3 12 10 20 8 7-2 11-9 18-8 6 1 7 6 6 10', 'M78 94c34 6 74 6 110-6'],
  sg: ['M18 82c9-20 19-38 29-40 8-1 9 9 3 19-7 12-16 20-16 23 0 4 8 1 17-8 11-11 23-24 33-23 8 1 8 12 1 20-6 7-13 10-16 7-2-2 0-7 5-11 8-6 18-9 27-5 8 4 4 14-2 17', 'M88 78c13 10 33 10 52 2 12-5 20-12 30-12 8 0 14 5 22 3 7-2 11-8 18-7', 'M92 96c40 4 78 2 112-8'],
  vp: ['M22 84c10-24 24-44 34-43 8 1 5 13-2 23-8 11-15 18-12 20 4 3 19-14 29-24 9-9 19-12 24-8 6 5-1 15-7 18-5 3-6-3-1-9 6-8 16-12 25-9 8 3 9 12 17 12 8 0 14-7 22-5 6 1 9 6 7 11', 'M108 94c28 6 58 4 86-4']
}
const signatureSvg = key => `<svg class="sig-sign" viewBox="0 0 240 120" aria-hidden="true" focusable="false"><g fill="none" stroke="#1F2937" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${(SIG_PATHS[key] || []).map(d => `<path d="${d}"/>`).join('')}</g></svg>`

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

const dataUrl = async file => {
  const ext = path.extname(file).toLowerCase().slice(1)
  const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg'
    : ext === 'png' ? 'image/png'
      : ext === 'ttf' ? 'font/ttf'
        : 'application/octet-stream'
  const body = (await readFile(file)).toString('base64')
  return `data:${mime};base64,${body}`
}

const safeName = value => String(value || 'authorization').replace(/[^a-z0-9_-]/gi, '-')

const date = (value, locale) => {
  if (!value) return '—'
  const d = new Date(String(value).length === 10 ? `${value}T00:00:00` : value)
  if (Number.isNaN(d.getTime())) return String(value)
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'long', year: 'numeric' }).format(d)
}

const duration = (from, to, strings) => {
  const days = Math.max(0, Math.round((new Date(to) - new Date(from)) / 86400000))
  const months = Math.round(days / 30.44)
  return months >= 1
    ? `${months} ${strings.months || 'mois'}`
    : `${days} ${strings.days || 'jours'}`
}

async function localChromePath() {
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
      ]
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']
  return candidates.find(candidate => existsSync(candidate)) || null
}

async function launchBrowser() {
  const puppeteer = (await import('puppeteer-core')).default
  if (process.env.VERCEL || process.env.CODE212_SERVERLESS === '1') {
    const chromium = (await import('@sparticuz/chromium')).default
    chromium.setGraphicsMode = false
    return puppeteer.launch({
      args: [
        ...chromium.args,
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--font-render-hinting=none'
      ],
      executablePath: await chromium.executablePath(),
      headless: chromium.headless
    })
  }
  const executablePath = process.env.CHROME_PATH || await localChromePath()
  if (!executablePath) throw new Error('No local Chromium/Chrome executable found')
  return puppeteer.launch({
    executablePath,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--font-render-hinting=none'
    ]
  })
}

async function getBrowser() {
  if (!browserPromise) {
    browserPromise = launchBrowser().catch(error => {
      browserPromise = null
      throw error
    })
  }
  return browserPromise
}

function template(payload, assets) {
  const {
    id, rid, ver = 1, token, beneficiary, university, photo, service,
    from, to, issued, qr, lang = 'en', vp = true, strings = {}, signatures = []
  } = payload
  const rtl = lang === 'ar'
  const locale = rtl ? 'ar-MA-u-nu-latn' : lang === 'fr' ? 'fr-FR' : 'en-GB'
  const t = (key, fallback) => esc(strings[key] ?? fallback)
  const verification = payload.verification || ''
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<style>
  @font-face{font-family:'C212 Arabic';src:url('${assets.regular}') format('truetype');font-weight:400;font-display:block}
  @font-face{font-family:'C212 Arabic';src:url('${assets.bold}') format('truetype');font-weight:700;font-display:block}
  @page{size:A4;margin:0}
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;width:210mm;height:297mm;background:#fff}
  body{font-family:'C212 Arabic','Segoe UI',Arial,sans-serif;color:#1F2937;-webkit-print-color-adjust:exact;print-color-adjust:exact;overflow:hidden}
  .page{position:relative;width:210mm;height:297mm;overflow:hidden}
  .hero{position:absolute;inset:0 0 auto 0;height:84mm;background-image:linear-gradient(180deg,rgba(28,10,26,.57),rgba(28,10,26,.92)),url('${assets.hero}');background-size:cover;background-position:center;color:#fff}
  .hero:after{content:"";position:absolute;inset-inline:0;bottom:-1px;height:1.6mm;background:linear-gradient(90deg,#C8479C,#7E2266)}
  .hero-inner{position:relative;height:100%;padding:9mm 14mm;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4mm}
  .kingdom{font-size:8.6pt;font-weight:700;letter-spacing:.16em;opacity:.92;text-transform:uppercase}
  .logo{height:15mm;width:auto;filter:drop-shadow(0 3px 8px rgba(0,0,0,.35))}
  .title{font-size:25pt;font-weight:700;line-height:1.15;margin:1mm 0 0;text-shadow:0 2px 14px rgba(0,0,0,.35)}
  .subtitle{font-size:11pt;opacity:.94;margin:0}
  .badge{margin-top:3mm;display:inline-flex;align-items:center;gap:2mm;padding:1.6mm 5mm;border-radius:99mm;background:#15966A;color:#fff;font-size:9.6pt;font-weight:700;box-shadow:0 5px 18px rgba(21,150,106,.35)}
  .badge .dot{width:2.2mm;height:2.2mm;border-radius:50%;background:#fff}
  .body{padding:92mm 14mm 0;position:relative}
  .identity{display:flex;gap:8mm;align-items:stretch}
  .identity-main{flex:1;min-width:0}
  .identity-head{display:flex;gap:5mm;align-items:flex-start}
  .student-photo{width:24mm;height:24mm;object-fit:cover;border:.25mm solid #E5E7EB;border-radius:2mm;background:#fff;flex:0 0 auto}
  .identity-text{flex:1;min-width:0}
  .eyebrow{font-size:8.2pt;font-weight:700;color:#6B7280;letter-spacing:.12em;text-transform:uppercase;margin-bottom:1.5mm}
  .name{font-size:20pt;font-weight:700;line-height:1.25;margin:0 0 1.4mm;color:#111827;overflow-wrap:anywhere}
  .uni{font-size:10.5pt;color:#6B7280;margin:0 0 5mm;overflow-wrap:anywhere}
  .rows{display:grid;gap:0}
  .row{display:flex;align-items:center;gap:4mm;padding:2.25mm 0;border-bottom:.25mm solid #E9EAF0;font-size:9.4pt}
  .row:last-child{border-bottom:0}
  .row .k{min-width:43mm;color:#6B7280}
  .row .v{font-weight:700;color:#111827;overflow-wrap:anywhere}
  .qr-card{width:52mm;border:.25mm solid #E5E7EB;border-radius:3mm;background:linear-gradient(160deg,#FCFAFC,#F6F2F7);padding:3mm;text-align:center}
  .qr-card img{width:38mm;height:38mm;display:block;margin:1.5mm auto 0}
  .qr-label{font-size:8pt;color:#6B7280;margin-bottom:1mm;font-weight:700}
  .validity{margin-top:6mm;border:.25mm solid #E5E7EB;border-radius:3mm;padding:4mm 5mm;display:flex;align-items:center;gap:5mm;background:#fff}
  .validity .block{flex:0 0 43mm}
  .validity .label{font-size:8pt;font-weight:700;color:#6B7280;letter-spacing:.1em;text-transform:uppercase}
  .validity .value{font-size:12.5pt;font-weight:700;margin-top:1mm;color:#111827}
  .validity .line{flex:1;height:.6mm;background:linear-gradient(90deg,#E9EAF0,#AF3485 22%,#AF3485 78%,#E9EAF0);position:relative;border-radius:99mm}
  .validity .duration{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#fff;border:.4mm solid #AF3485;color:#AF3485;border-radius:99mm;padding:1mm 3mm;font-size:8.4pt;font-weight:700;white-space:nowrap}
  .signatures{margin-top:5mm;border:.25mm solid #E5E7EB;border-radius:3mm;padding:3mm;display:grid;gap:2.6mm;background:#fff}
  .sig-title{grid-column:1/-1;font-size:8pt;font-weight:700;color:#6B7280;letter-spacing:.1em;text-transform:uppercase;margin-bottom:.4mm}
  .sig-card{text-align:center;border:.2mm solid #F1E4EC;border-radius:2mm;padding:2mm 1.6mm;background:linear-gradient(160deg,#FCFAFC,#F8F3F8)}
  .sig-media{display:flex;align-items:center;justify-content:center;gap:1.7mm;margin-bottom:1mm}
  .sig-card img.sig-qr{width:12.4mm;height:12.4mm;display:block;background:#fff;border-radius:1mm}
  .sig-sign{width:14mm;height:7mm;display:block;flex:0 0 auto}
  .sig-label{font-size:7.4pt;font-weight:700;color:#111827;line-height:1.3}
  .sig-date{font-size:6.8pt;color:#6B7280;margin-top:.5mm}
  .verification{margin-top:6mm}
  .verification .url{font-size:8pt;color:#374151;word-break:break-all;line-height:1.5;margin-top:1.4mm}
  .notice{margin-top:5mm;border:.35mm solid #FED7AA;background:#FFF7ED;border-radius:3mm;padding:3.4mm 4mm;color:#9A3412}
  .notice b{display:block;font-size:9.6pt;margin-bottom:1mm;letter-spacing:.08em}
  .notice p{font-size:8.2pt;line-height:1.45;margin:0}
  .seal{position:absolute;inset-inline-end:16mm;bottom:39mm;width:30mm;height:30mm;border-radius:50%;border:.8mm solid rgba(175,52,133,.38);display:flex;align-items:center;justify-content:center;text-align:center;transform:rotate(-12deg);color:rgba(175,52,133,.5);font-size:7.2pt;font-weight:700;line-height:1.35;padding:3mm}
  .seal:before{content:"";position:absolute;inset:1.8mm;border:.25mm dashed rgba(175,52,133,.4);border-radius:50%}
  .footer{position:absolute;inset:0 0 0 0;top:auto;height:24mm;border-top:.25mm solid #E5E7EB;padding:4mm 14mm 0;display:flex;align-items:center;justify-content:space-between;gap:5mm;color:#6B7280}
  .footer img{height:13mm;width:auto;opacity:.92}
  .footer .mid{text-align:center;flex:1}
  .footer .ref{font-size:8pt;font-weight:700;color:#374151}
  .footer .city{font-size:7.8pt;margin-top:1mm}
  .footer .watermark{font-size:7pt;opacity:.75}
  html[dir="rtl"] .kingdom{letter-spacing:0;text-transform:none}
  html[dir="rtl"] .title{font-size:22pt;line-height:1.35}
  html[dir="rtl"] .subtitle{font-size:10.5pt;line-height:1.7}
  html[dir="rtl"] .name{font-size:18pt;line-height:1.55}
  html[dir="rtl"] .uni{font-size:10pt;line-height:1.65}
  html[dir="rtl"] .row{align-items:flex-start;font-size:9.2pt;line-height:1.65}
  html[dir="rtl"] .row .k{min-width:40mm;flex:0 0 40mm}
  html[dir="rtl"] .eyebrow{letter-spacing:0;text-transform:none}
  html[dir="rtl"] .validity .label{letter-spacing:0;text-transform:none}
  html[dir="rtl"] .validity .value{font-size:11.5pt;line-height:1.6}
  html[dir="rtl"] .notice p{line-height:1.7;font-size:8pt}
  html[dir="rtl"] .duration{transform:translate(50%,-50%)}
  html[dir="rtl"] .sig-title{letter-spacing:0;text-transform:none}
  html[dir="rtl"] .sig-label{line-height:1.5}
  html[dir="rtl"] .qr-card{order:2}
  html[dir="rtl"] .identity-main{order:1}
</style>
</head>
<body>
<div class="page">
  <section class="hero">
    <div class="hero-inner">
      <div class="kingdom">${t('kingdom', 'ROYAUME DU MAROC · UNIVERSITÉ CADI AYYAD')}</div>
      <img class="logo" src="${assets.logo}" alt="">
      <h1 class="title">${t('authorization', "AUTORISATION D'ACCÈS")}</h1>
      <p class="subtitle">${t('centre', 'Centre Code 212 et/ou Bibliothèque numérique')}</p>
      <div class="badge"><span class="dot"></span>${t('authorized', 'AUTORISÉ')}</div>
    </div>
  </section>

  <section class="body">
    <div class="identity">
      <div class="identity-main">
        <div class="identity-head">
          ${/^data:image\//i.test(photo || '') ? `<img class="student-photo" src="${esc(photo)}" alt="">` : ''}
          <div class="identity-text">
            <div class="eyebrow">${t('beneficiary', 'BÉNÉFICIAIRE')}</div>
            <h2 class="name">${esc(beneficiary)}</h2>
            <p class="uni">${esc(university)}</p>
          </div>
        </div>
        <div class="rows">
          <div class="row"><span class="k">${t('authNo', "N° d'autorisation")}</span><span class="v">${esc(id)} · v${esc(ver)}</span></div>
          <div class="row"><span class="k">${t('requestRef', 'Référence demande')}</span><span class="v">${esc(rid)}</span></div>
          <div class="row"><span class="k">${t('services', 'Service(s)')}</span><span class="v">${esc(service)}</span></div>
          <div class="row"><span class="k">${t('issuedOn', 'Délivrée le')}</span><span class="v">${esc(date(issued, locale))}</span></div>
        </div>
      </div>
      <div class="qr-card">
        <div class="qr-label">${t('scan', 'Scanner pour vérifier')}</div>
        ${qr ? `<img src="${esc(qr)}" alt="QR">` : '<div style="height:38mm"></div>'}
      </div>
    </div>

    <div class="validity">
      <div class="block">
        <div class="label">${t('start', 'DÉBUT')}</div>
        <div class="value">${esc(date(from, locale))}</div>
      </div>
      <div class="line"><span class="duration">${esc(duration(from, to, strings))}</span></div>
      <div class="block" style="text-align:end">
        <div class="label">${t('end', 'FIN')}</div>
        <div class="value">${esc(date(to, locale))}</div>
      </div>
    </div>

    ${Array.isArray(signatures) && signatures.length ? `<div class="signatures" style="grid-template-columns:repeat(${signatures.length},1fr)">
      <div class="sig-title">${t('signatures', 'Signatures authentifiǸes')}</div>
      ${signatures.map(s => `<div class="sig-card">
        <div class="sig-media">
          ${s.image ? `<img class="sig-sign" src="${esc(s.image)}" alt="" style="object-fit:contain">` : `<div class="sig-sign" style="display:flex;align-items:center;justify-content:center;border:.2mm dashed #CBD5E1;border-radius:1mm;font-size:5.5pt;color:#94A3B8;background:#fff">Signature</div>`}
          ${s.qr ? `<img class="sig-qr" src="${esc(s.qr)}" alt="">` : ''}
        </div>
        <div class="sig-label">${esc(s.label || '')}</div>
        <div class="sig-date">${esc(date(s.date, locale))}</div>
      </div>`).join('')}
    </div>` : ''}

    <div class="verification">
      <div class="eyebrow">${t('verification', 'VÉRIFICATION')}</div>
      <div class="url">${esc(verification)}</div>
    </div>

    <div class="notice">
      <b>${t('demoDoc', 'DOCUMENT DE DÉMONSTRATION')}</b>
      <p>${t('demoNotice', "Signature simulée – ceci n'est pas une autorisation officielle.")}</p>
    </div>

    <div class="seal">${t('simulatedVisa', 'Visa simulé · CODE 212')}<br>UCA</div>
  </section>

  <footer class="footer">
    <img src="${assets.uca}" alt="">
    <div class="mid">
      <div class="ref">${esc(id)} · Code 212</div>
      <div class="city">${t('city', 'Université Cadi Ayyad – Marrakech')}</div>
      <div class="watermark">${t('footerNote', 'Frontend demo — simulated signature and verification.')}</div>
    </div>
    <img src="${assets.men}" alt="">
  </footer>
</div>
<script>
  // Keep dynamic values out of the printed output; only used to settle fonts.
  window.__c212Ready = document.fonts ? document.fonts.ready : Promise.resolve()
</script>
</body>
</html>`
}

export async function buildPdf(payload = {}) {
  const lang = ['en', 'fr', 'ar'].includes(payload.lang) ? payload.lang : 'en'
  const assetFiles = {
    regular: FONT_REGULAR,
    bold: FONT_BOLD,
    hero: path.join(ROOT, 'assets/hero.jpg'),
    logo: path.join(ROOT, 'assets/l212.png'),
    uca: path.join(ROOT, 'assets/uca.png'),
    men: path.join(ROOT, 'assets/men.png')
  }
  for (const file of Object.values(assetFiles)) {
    try { await stat(file) } catch { throw new Error(`Missing PDF asset: ${path.relative(ROOT, file)}`) }
  }
  const assets = {}
  for (const [key, file] of Object.entries(assetFiles)) assets[key] = await dataUrl(file)

  const browser = await getBrowser()
  const page = await browser.newPage()
  try {
    await page.setViewport({ width: 1123, height: 1587, deviceScaleFactor: 2 })
    await page.setContent(template(payload, assets), { waitUntil: 'load' })
    await page.evaluate(async () => {
      if (window.__c212Ready) await window.__c212Ready
      await Promise.all([...document.images].map(img => img.decode().catch(() => {})))
    })
    return await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false
    })
  } finally {
    await page.close()
  }
}

export function pdfFilename(payload) {
  return `${safeName(payload?.id || 'authorization')}${payload?.lang === 'ar' ? '-ar' : payload?.lang === 'fr' ? '-fr' : ''}.pdf`
}

export async function closeBrowser() {
  if (!browserPromise) return
  try {
    const browser = await browserPromise
    await browser.close()
  } catch (error) {
    console.warn('[CODE212] pdf browser close failed', error?.message || error)
  } finally {
    browserPromise = null
  }
}

export { esc as escapeHtml }
