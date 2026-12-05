import { LG } from '../logos.js'
import { SV, fd, rq_, vurl, qrU, sigUrl, sigPng, signaturesFor } from './core.js'
import { tr, locale, pdfTxt, pdfFit } from './i18n.jsx'

export async function generatePDFLocal(db, id, toast) {
  if (!window.jspdf) return toast('PDF library unavailable — please retry online', 1)
  const a = db.auths.find(x => x.id == id)
  if (!a) return toast('Authorization not found', 1)
  try {
    const r = rq_(db, a.rid), owner = db.users.find(u => u.email == r.email), uphoto = owner?.photo || '', p = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' })
    const W = 210, H = 297, M = 15.5, CW = W - 2 * M, BH = 88.2
    const fdf = d => d ? new Date(d + 'T00:00:00').toLocaleDateString(locale(), { day: '2-digit', month: 'long', year: 'numeric' }) : '—'
    const DARK = [28, 10, 26], PLUM = [160, 42, 120], INK = [31, 41, 55], MUT = [107, 114, 128], BORD = [229, 231, 235], GREEN = [21, 128, 61], CARD = [250, 247, 250], OBG = [255, 247, 237], OB = [253, 186, 116], OI = [154, 52, 18]
    const RTL = (document.documentElement.lang || '').startsWith('ar')
    const mx = (x, w = 0) => RTL ? W - x - w : x
    const txt = (s, x, y, size, font = 'normal', color = INK, align = 'left') => { if (RTL) { x = mx(x); align = align === 'left' ? 'right' : align === 'right' ? 'left' : align } return pdfTxt(p, s, x, y, size, font, color, align) }
    const fit = (s, maxW, size, font = 'normal', min = 6.4) => pdfFit(p, s, maxW, size, font, min)
    const rbox = (x, y, w, h, fill, stroke = BORD, r = 3.5, lw = .25) => { x = mx(x, w); p.setFillColor(...fill); p.setDrawColor(...stroke); p.setLineWidth(lw); p.roundedRect(x, y, w, h, r, r, 'FD') }
    const rul = (x1, y1, x2, y2) => p.line(mx(x1), y1, mx(x2), y2)
    const imgEl = src => new Promise(res => { const i = new Image(); if (/^https?:/i.test(src) && !src.startsWith(location.origin)) i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src })
    const logoFit = async (img, cx, cy, opt = {}) => { if (!img) return; const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; let w, h; if (opt.w) { w = opt.w; h = w * ih / iw } else { h = opt.h; w = h * iw / ih } p.addImage(img, cx - w / 2, cy - h / 2, w, h, undefined, 'FAST') }
    // 1. HERO
    p.saveGraphicsState(); p.rect(0, 0, W, BH); if (typeof p.clip === 'function') p.clip(); else p.internal.write('W n')
    p.setFillColor(...DARK); p.rect(0, 0, W, BH, 'F')
    const hero = await imgEl(location.protocol === 'file:' ? (LG.hero || 'assets/hero.jpg') : 'assets/hero.jpg')
    if (hero) { try { const iw = hero.naturalWidth, ih = hero.naturalHeight, sc = Math.max(W / iw, BH / ih), dw = iw * sc, dh = ih * sc; p.addImage(hero, (W - dw) / 2, (BH - dh) / 2, dw, dh, undefined, 'FAST') } catch (e) { console.warn('hero image skipped', e) } }
    for (let i = 0; i < BH; i += .7) { const t = i / BH, op = .56 + .30 * t; p.setGState(new p.GState({ opacity: op })); p.setFillColor(...DARK); p.rect(0, i, W, .8, 'F') }
    p.setGState(new p.GState({ opacity: 1 })); p.restoreGraphicsState()
    txt(tr('ROYAUME DU MAROC · UNIVERSITÉ CADI AYYAD'), W / 2, 10.6, 8.2, 'bold', [255, 255, 255], 'center')
    await logoFit(await imgEl(LG.l212), W / 2, 23.6, { w: 67 })
    txt(tr("AUTORISATION D'ACCÈS"), W / 2, 39.2, 27, 'bold', [255, 255, 255], 'center')
    txt(tr('Centre Code 212 et/ou Bibliothèque numérique'), W / 2, 46.9, 11.5, 'normal', [255, 255, 255], 'center')
    const bw = 43, bhh = 9.5, bx = (W - bw) / 2, by = 51.2; p.setFillColor(...GREEN); p.roundedRect(bx, by, bw, bhh, bhh / 2, bhh / 2, 'F'); p.setFillColor(255, 255, 255); p.circle(bx + 5.6, by + bhh / 2, 1.16, 'F'); txt(tr('AUTORISÉ'), bx + 9.5, by + 6.1, 9.8, 'bold', [255, 255, 255])
    p.setFillColor(...PLUM); p.rect(0, BH - 1.4, W, 1.4, 'F')
    // 2/3. IDENTITY + QR
    const top = BH + 9.2, leftW = 112, gap = 8.5, rightX = M + leftW + gap, rightW = CW - leftW - gap
    const idX = uphoto ? M + 26 : M
    txt(tr('BÉNÉFICIAIRE'), idX, top + 3.5, 8.4, 'bold', MUT)
    txt(r.fn + ' ' + r.ln, idX, top + 12.7, 22, 'bold', INK)
    txt(r.uni, idX, top + 19.1, 10.2, 'normal', MUT)
    if (uphoto) {
      const ui = await imgEl(uphoto)
      if (ui) {
        try { p.addImage(ui, uphoto.startsWith('data:image/png') ? 'PNG' : 'JPEG', mx(M, 22), top + 1, 22, 22, undefined, 'FAST') } catch (e) { console.warn('student photo skipped', e) }
        p.setDrawColor(...BORD); p.setLineWidth(.25); p.rect(mx(M, 22), top + 1, 22, 22)
      }
    }
    const rows = [[tr("N° d'autorisation"), a.id + ' (v' + a.ver + ')'], [tr('Référence demande'), r.id], [tr('Service(s)'), tr(SV[a.svc])], [tr('Délivrée le'), fdf(a.issued)]]
    let ry = top + 27.2; const rh = 9.5; p.setDrawColor(...BORD); p.setLineWidth(.21)
    rows.forEach(([k, v]) => { txt(k, M, ry + 6, 8.8, 'normal', MUT); txt(v, M + 46.6, ry + 6, 9.4, 'bold', INK); rul(M, ry + 8.5, M + leftW, ry + 8.5); ry += rh })
    const qrBottom = top; const qrH = 64.2; rbox(rightX, qrBottom, rightW, qrH, CARD, BORD, 3.5, .25)
    const qrSize = 39.5, qrX = rightX + (rightW - qrSize) / 2, qrY = qrBottom + 15.9; p.addImage(qrU(vurl(a), 8), 'GIF', mx(qrX, qrSize), qrY, qrSize, qrSize, undefined, 'FAST')
    txt(tr('Scanner pour vérifier'), rightX + rightW / 2, qrBottom + 8.8, 8.6, 'normal', MUT, 'center')
    // 4. VALIDITY
    const valTop = qrBottom + qrH + 6.3, valH = 32.5; rbox(M, valTop, CW, valH, [255, 255, 255], BORD, 3.5, .25)
    txt(tr('PÉRIODE DE VALIDITÉ'), M + 6.3, valTop + 7.1, 8.4, 'bold', MUT)
    txt(tr('DÉBUT'), M + 6.3, valTop + 18.3, 7.8, 'bold', MUT); txt(fdf(a.from), M + 6.3, valTop + 26.5, 13, 'bold', INK)
    txt(tr('FIN'), M + CW - 6.3, valTop + 18.3, 7.8, 'bold', MUT, 'right'); txt(fdf(a.to), M + CW - 6.3, valTop + 26.5, 13, 'bold', INK, 'right')
    const ly = valTop + 21.2, gh = 10.9; p.setDrawColor(...PLUM); p.setLineWidth(.56); rul(M + 52.9, ly, W / 2 - gh, ly); rul(W / 2 + gh, ly, M + CW - 52.9, ly)
    const dd = Math.max(0, Math.round((new Date(a.to) - new Date(a.from)) / 864e5)), dm = Math.round(dd / 30.44), dur = dm >= 1 ? dm + ' ' + tr('mois') : dd + ' ' + tr('jours'); txt(dur, W / 2, ly + 1.1, 8.6, 'bold', PLUM, 'center')
    // 4b. AUTHENTICATED SIGNATURES (only when all three approvals exist)
    const sigs = signaturesFor(r)
    let verY = valTop + valH + 8.5
    if (sigs.length === 3) {
      const sigTop = valTop + valH + 4.5; txt(tr('Authenticated signatures'), M, sigTop + 3, 7.4, 'bold', MUT)
      const cardH = 22.5, cardY = sigTop + 5.3, gapS = 3.2, cardW = (CW - 2 * gapS) / 3
      for (const [i, s] of sigs.entries()) {
        const x = M + i * (cardW + gapS)
        rbox(x, cardY, cardW, cardH, CARD, BORD, 2.2, .22)
        const qs = 12.4, sw = 14, sh = 7, gapI = 1.7, pairW = sw + gapI + qs, pairX = x + (cardW - pairW) / 2, pairY = cardY + 2
        p.addImage(sigPng(s.key), 'PNG', mx(pairX, sw), pairY + (qs - sh) / 2, sw, sh, undefined, 'FAST')
        p.addImage(qrU(sigUrl(a, s.key), 3), 'GIF', mx(pairX + sw + gapI, qs), pairY, qs, qs, undefined, 'FAST')
        txt(tr(s.label), x + cardW / 2, cardY + 18.6, 6.4, 'bold', INK, 'center')
        txt(fdf(s.date), x + cardW / 2, cardY + 21.2, 5.6, 'normal', MUT, 'center')
      }
      verY = cardY + cardH + 5.2
    }
    // 5. VERIFICATION
    txt(tr('VÉRIFICATION'), M, verY, 8.4, 'bold', MUT)
    const url = vurl(a); p.setFont('helvetica', 'normal'); p.setFontSize(fit(url, CW, 8.2)); p.setTextColor(...INK); p.text(url, RTL ? W - M : M, verY + 5.6, { align: RTL ? 'right' : 'left' })
    // 6. DEMO NOTICE
    const nTop = verY + 11.3, nH = sigs.length === 3 ? 16.5 : 20.5; rbox(M, nTop, CW, nH, OBG, OB, 3.5, .32)
    txt(tr('DOCUMENT DE DÉMONSTRATION'), M + 5.6, nTop + 7.4, 10.2, 'bold', OI)
    const nl = tr("Signature simulée – ceci n'est pas une autorisation officielle. (Demo document – simulated signature.)")
    txt(nl, M + 5.6, nTop + nH - 6.4, fit(nl, CW - 11.3, 8.4, 'normal', 7), 'normal', OI)
    // 7. FOOTER
    const fl = nTop + nH + 9.2; p.setDrawColor(...BORD); p.setLineWidth(.25); rul(M, fl, W - M, fl)
    await logoFit(await imgEl(LG.uca), M + 7.8, fl + 13.4, { h: 18.3 })
    await logoFit(await imgEl(LG.men), W - M - 9.5, fl + 13.4, { h: 15.5 })
    txt(a.id + ' · Code 212', W / 2, fl + 9.5, 8.2, 'bold', MUT, 'center'); txt(tr('Université Cadi Ayyad – Marrakech'), W / 2, fl + 15.2, 8.2, 'normal', MUT, 'center')
    try { p.save(a.id + '.pdf') } catch (e) { try { const blob = p.output('blob'); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = a.id + '.pdf'; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) } catch (e2) { console.error('[CODE212] pdf save failed', e2); throw e2 } }
    toast('PDF generated')
  } catch (e) { console.error('[CODE212] pdf failed', e); toast('PDF generation failed: ' + (e?.message || e), 1) }
}

/* Chromium/Puppeteer PDF maker with graceful jsPDF fallback. */
const PDF_T_KEYS = {
  kingdom: 'ROYAUME DU MAROC · UNIVERSITÉ CADI AYYAD',
  authorization: "AUTORISATION D'ACCÈS",
  centre: 'Centre Code 212 et/ou Bibliothèque numérique',
  authorized: 'AUTORISÉ',
  beneficiary: 'BÉNÉFICIAIRE',
  authNo: "N° d'autorisation",
  requestRef: 'Référence demande',
  services: 'Service(s)',
  issuedOn: 'Délivrée le',
  scan: 'Scanner pour vérifier',
  validity: 'PÉRIODE DE VALIDITÉ',
  start: 'DÉBUT',
  end: 'FIN',
  months: 'mois',
  days: 'jours',
  verification: 'VÉRIFICATION',
  demoDoc: 'DOCUMENT DE DÉMONSTRATION',
  demoNotice: "Signature simulée – ceci n'est pas une autorisation officielle. (Demo document – simulated signature.)",
  signatures: 'Authenticated signatures',
  simulatedVisa: 'Visa simulé · CODE 212',
  city: 'Université Cadi Ayyad – Marrakech',
  footerNote: 'Frontend demo — simulated signature and verification.'
}

function pdfPayload(db, a) {
  const r = rq_(db, a.rid) || {}, strings = {}
  Object.entries(PDF_T_KEYS).forEach(([k, v]) => { strings[k] = tr(v) })
  return {
    id: a.id,
    rid: r.id || a.rid,
    ver: a.ver,
    token: a.token,
    beneficiary: `${r.fn || ''} ${r.ln || ''}`.trim(),
    university: r.uni || '',
    photo: (db.users.find(u => u.email == r.email) || {}).photo || '',
    service: tr(SV[a.svc]),
    from: a.from,
    to: a.to,
    issued: a.issued,
    qr: qrU(vurl(a), 8),
    verification: vurl(a),
    signatures: signaturesFor(r).map(s => ({ key: s.key, label: tr(s.label), qr: qrU(sigUrl(a, s.key), 4), date: s.date })),
    lang: document.documentElement.lang || 'en',
    vp: !!db.cfg?.vp,
    strings
  }
}

function saveBlob(blob, name) {
  const u = URL.createObjectURL(blob)
  const l = document.createElement('a')
  l.href = u
  l.download = name
  document.body.appendChild(l)
  l.click()
  l.remove()
  setTimeout(() => URL.revokeObjectURL(u), 4000)
}

export async function generatePDF(db, id, toast) {
  const a = db.auths.find(x => x.id == id)
  if (!a) return toast(tr('Authorization not found'), 1)
  if ((localStorage.getItem('c212pdf') || 'chromium') !== 'jspdf') {
    try {
      const base = import.meta.env.BASE_URL || '/'
      const url = new URL(`${base}api/pdf`, location.href.split('#')[0])
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pdfPayload(db, a))
      })
      if (!res.ok) throw new Error('HTTP ' + res.status)
      const lang = document.documentElement.lang
      saveBlob(await res.blob(), `${a.id}${lang === 'ar' ? '-ar' : lang === 'fr' ? '-fr' : ''}.pdf`)
      toast(tr('Chromium PDF generated'))
      return
    } catch (e) {
      console.warn('[CODE212] Chromium PDF unavailable, using local renderer', e)
    }
  }
  return generatePDFLocal(db, id, toast)
}
