import { readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { buildPdf, closeBrowser, pdfFilename } from '../server/pdf.mjs'

const outDir = path.join(os.tmpdir(), 'code212-pdf-tests')
await mkdir(outDir, { recursive: true })

// qr.png is an optional local preview asset; the template also renders a
// placeholder when no QR data URL is supplied.
let qr = ''
try {
  const qrBytes = await readFile(path.resolve('qr.png'))
  qr = `data:image/png;base64,${qrBytes.toString('base64')}`
} catch {
  console.log('qr.png not found — testing the PDF template without an embedded QR image.')
}

const strings = {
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
  demoNotice: "Signature simulée – ceci n'est pas une autorisation officielle.",
  signatures: 'Signatures authentifiées',
  simulatedVisa: 'Visa simulé · CODE 212',
  city: 'Université Cadi Ayyad – Marrakech',
  footerNote: 'Frontend demo — simulated signature and verification.'
}

const base = {
  id: 'AUT-2026-0001',
  rid: 'ACC-2026-00001',
  ver: 2,
  token: 'kkvnsrn3u54tdusaw8gnrbnj',
  beneficiary: 'Yassine Alaoui',
  university: 'Université Mohammed V',
  photo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  service: 'Code 212 + Digital Library',
  from: '2026-01-01',
  to: '2027-01-30',
  issued: '2025-12-01',
  qr,
  verification: 'https://code212-access.vercel.app/#/verify/kkvnsrn3u54tdusaw8gnrbnj',
  signatures: [
    { key: 'director', label: 'Director Code 212', qr, date: '2025-11-20' },
    { key: 'sg', label: 'Secretary General', qr, date: '2025-11-21' },
    { key: 'vp', label: 'Vice President', qr, date: '2025-11-22' }
  ],
  vp: true
}

const variants = [
  { lang: 'en', strings },
  {
    lang: 'fr',
    strings: {
      ...strings,
      kingdom: 'ROYAUME DU MAROC · UNIVERSITÉ CADI AYYAD',
      authorization: "AUTORISATION D'ACCÈS",
      beneficiary: 'BÉNÉFICIAIRE',
      demoNotice: "Signature simulée – ceci n'est pas une autorisation officielle."
    }
  },
  {
    lang: 'ar',
    strings: {
      kingdom: 'المملكة المغربية · جامعة القاضي عياض',
      authorization: 'تصريح بالوصول',
      centre: 'مركز CODE 212 و/أو المكتبة الرقمية',
      authorized: 'ساري',
      beneficiary: 'المستفيد',
      authNo: 'رقم التصريح',
      requestRef: 'مرجع الطلب',
      services: 'الخدمة (الخدمات)',
      issuedOn: 'تاريخ الإصدار',
      scan: 'امسح للتحقق',
      validity: 'فترة الصلاحية',
      start: 'من',
      end: 'إلى',
      months: 'شهرًا',
      days: 'يومًا',
      verification: 'التحقق',
      demoDoc: 'وثيقة عرض توضيحي',
      demoNotice: 'توقيع محاكى — هذا ليس تصريحًا رسميًا.',
      simulatedVisa: 'تأشيرة محاكاة · CODE 212',
      city: 'جامعة القاضي عياض — مراكش',
      footerNote: 'عرض واجهة — التوقيع والتحقق محاكيان.'
    }
  }
]

for (const variant of variants) {
  const payload = { ...base, ...variant }
  const pdf = await buildPdf(payload)
  const file = path.join(outDir, pdfFilename(payload))
  await writeFile(file, pdf)
  console.log(`${payload.lang}: ${file} (${Math.round(pdf.length / 1024)} KB)`)
}
await closeBrowser()
