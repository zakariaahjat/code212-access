/* ===== CODE 212 ACCESS — React feature layer =====
   Ports the vanilla product upgrades (scenario switcher, richer dashboards,
   notification centre, verification actions, upload quality, admin helpers,
   dark mode, privacy, consent, tour) to the React app without changing the
   existing routes, storage keys or workflow. All data stays local. */
import React, { useEffect, useState } from 'react'
import { LS, D, TD, ST, STU_STATE, stuState, stA, fd, my_, myN_, RND, SV } from './core'
import { tr } from './i18n.jsx'
import { I, IP } from './icons.jsx'

Object.assign(IP, {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.8 6.8-4M8.6 13.2l6.8 4"/>',
  circle: '<circle cx="12" cy="12" r="9"/>'
})

const THEME_KEY = 'c212theme', MASK_KEY = 'c212mask', CONSENT_KEY = 'c212consent', TOUR_KEY = 'c212tour'
const get = k => { try { return LS.getItem(k) } catch (e) { return null } }
const set = (k, v) => { try { LS.setItem(k, v) } catch (e) {} }

const state = {
  theme: get(THEME_KEY) === 'dark' ? 'dark' : 'light',
  mask: get(MASK_KEY) === '1',
  consent: get(CONSENT_KEY) || '',
  tour: get(TOUR_KEY) || ''
}

function applyTheme(v) {
  document.documentElement.dataset.theme = v
  document.documentElement.style.colorScheme = v
}
applyTheme(state.theme)

const subs = new Set()
const emit = () => subs.forEach(fn => fn())

export function useFeatures() {
  const [, force] = useState(0)
  useEffect(() => { const fn = () => force(n => n + 1); subs.add(fn); return () => subs.delete(fn) }, [])
  return { ...state, ...actions }
}

const say = (m, e) => { try { window.dispatchEvent(new CustomEvent('c212toast', { detail: { m, e } })) } catch (err) {} }

export function setTheme(v) {
  state.theme = v === 'dark' ? 'dark' : 'light'
  applyTheme(state.theme)
  set(THEME_KEY, state.theme)
  emit()
}
export function toggleTheme() { setTheme(state.theme === 'dark' ? 'light' : 'dark') }
export function toggleMask() { state.mask = !state.mask; set(MASK_KEY, state.mask ? '1' : '0'); emit() }
export function setConsent(v) { state.consent = v || 'accepted'; set(CONSENT_KEY, state.consent); emit(); say(state.consent === 'essential' ? 'Essential cookies only' : 'Consent saved') }
export function dismissTour() { state.tour = new Date().toISOString(); set(TOUR_KEY, state.tour); emit(); say('Tour dismissed') }
export function resetTour() { state.tour = ''; LS.removeItem(TOUR_KEY); emit() }

export function copy(text, msg) {
  const done = () => say(msg || 'Copied')
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(fallback)
  else fallback()
  function fallback() {
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'
    document.body.append(t); t.select()
    try { document.execCommand('copy'); done() } catch (e) { say('Copy is not available', 1) }
    t.remove()
  }
}
export const copyToken = t => copy(t, 'Token copied')
export const verifyUrl = t => location.href.split('#')[0] + '#/verify/' + t
export const copyLink = t => copy(verifyUrl(t), 'Verification link copied')
export function share(t) {
  const url = verifyUrl(t)
  if (navigator.share) navigator.share({ title: 'CODE 212 ACCESS — verification', url }).catch(() => {})
  else copy(url, 'Link copied — share it manually')
}
export function printProof() {
  document.body.classList.add('print-verify')
  const clean = () => document.body.classList.remove('print-verify')
  window.addEventListener('afterprint', clean, { once: true })
  setTimeout(() => { window.print(); setTimeout(clean, 800) }, 60)
}

export function exportData(db, U) {
  const mine = U.role == 'student' ? db.reqs.filter(r => r.email == U.email) : db.reqs
  const payload = {
    generatedAt: new Date().toISOString(), demo: true,
    profile: { name: U.name, email: U.email, role: U.role },
    requests: mine,
    authorizations: db.auths.filter(a => mine.some(r => r.id == a.rid)),
    notifications: db.notifs.filter(n => n.to == U.email || n.to == 'role:' + U.role),
    settings: { language: document.documentElement.lang, theme: state.theme, piiMasked: state.mask }
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a'); a.href = url; a.download = 'code212-my-data.json'; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  say('Your demo data was exported')
}

export function csvAudit(db, U, AU) {
  if (U.role != 'admin') return say('Not permitted', 1)
  const rows = db.audit.filter(a => !AU || (a.a + a.u + a.res).toLowerCase().includes(AU.toLowerCase())).slice(0, 500)
  const body = [['Timestamp', 'User', 'Action', 'Resource', 'Result']].concat(rows.map(a => [a.d, a.u, a.a, a.res, a.ok ? 'Success' : 'Denied']))
  const url = URL.createObjectURL(new Blob([body.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = 'code212-audit.csv'; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  say('Audit CSV exported')
}

/* ---------- demo scenario switcher ---------- */
export const SCENARIOS = [
  ['draft', 'Draft', 'DRAFT'], ['submitted', 'Submitted', 'SUB'], ['review', 'Under review', 'REV'],
  ['info', 'Needs info', 'CMP'], ['rejected', 'Rejected', 'REJ'], ['issued', 'Issued', 'ISS'],
  ['expired', 'Expired', 'EXPIRED'], ['suspended', 'Suspended', 'SUSPENDED']
]
const HIST = ['SUB', 'REV', 'V212', 'SG', 'VP', 'ISS']

export function applyScenario(db, U, key) {
  const s = SCENARIOS.find(x => x[0] == key); if (!s) return null
  const student = U.role == 'student' ? U : db.users.find(u => u.role == 'student')
  const id = 'ACC-2026-90001'
  let r = db.reqs.find(x => x.id == id)
  if (!r) {
    r = {
      id, fn: student.name.split(' ')[0], ln: student.name.split(' ').slice(1).join(' ') || 'Demo', email: student.email,
      cin: 'AB900001', tel: '+212600000000', dob: '2000-01-01', country: 'Maroc', uni: 'Université Mohammed V',
      fac: 'Faculté des Sciences', sn: 'E90001', field: 'Informatique', level: 'Master 1', year: '2026/2027',
      svc: 'both', from: D(-3), to: D(87), reason: 'Scenario preview — academic research access.', project: 'Demo scenario request',
      lab: '', status: 'SUB', owner: 'Imane Tazi', created: D(-3), upd: D(-3), closed: null,
      docs: [{ n: 'cin-passport.pdf', kind: 'CIN / Passport', size: '1.1 MB', st: 'ok', obs: '' }, { n: 'student-card.jpg', kind: 'Student card', size: '720 KB', st: 'ok', obs: '' }],
      hist: [{ d: D(-3), who: student.name, role: 'Student', from: '', to: 'SUB', t: 'Request submitted', vis: 1 }],
      notes: [], scenario: true
    }
    db.reqs.push(r)
  } else {
    r.fn = student.name.split(' ')[0]; r.ln = student.name.split(' ').slice(1).join(' ') || 'Demo'
    r.email = student.email; r.scenario = true
  }
  const status = s[2]
  const reqStatus = status == 'EXPIRED' || status == 'SUSPENDED' ? 'ISS' : status
  const idx = HIST.indexOf(reqStatus)
  r.status = reqStatus; r.upd = TD(); r.closed = null; r.grant = null; r.owner = 'Imane Tazi'
  r.hist = [{ d: D(-8), who: r.fn + ' ' + r.ln, role: 'Student', from: '', to: 'SUB', t: 'Request submitted', vis: 1 }]
  const chain = reqStatus == 'DRAFT' ? [] : reqStatus == 'REJ' ? ['SUB', 'REV', 'V212', 'SG', 'REJ'] : reqStatus == 'CMP' ? ['SUB', 'REV', 'CMP'] : HIST.slice(0, idx + 1)
  chain.forEach((c, i) => { if (i) r.hist.push({ d: D(-7 + i), who: i % 2 ? 'Imane Tazi' : 'Pr. Rachid Amrani', role: i % 2 ? 'Agent Code 212' : 'Directeur Code 212', from: chain[i - 1], to: c, t: 'Status advanced', vis: 1 }) })
  r.notes = []
  if (status == 'CMP') { r.notes.push({ d: D(-1), who: 'Imane Tazi', t: 'Please upload a legible, valid student card.', vis: 1 }); r.docs[1].st = 'incomplete' }
  if (status == 'REJ') { r.notes.push({ d: TD(), who: 'Secrétaire général UCA', t: 'Hors périmètre académique', vis: 1 }); r.closed = TD() }
  let auth = db.auths.find(a => a.rid == r.id && a.scenario)
  if (['ISS', 'EXPIRED', 'SUSPENDED'].includes(status)) r.grant = { svc: r.svc, from: D(-5), to: D(85) }
  else { r.grant = null; if (auth) { db.auths = db.auths.filter(a => a !== auth); auth = null } }
  if (['ISS', 'EXPIRED', 'SUSPENDED'].includes(status)) {
    if (!auth) {
      auth = { id: 'AUT-2026-9001', rid: r.id, token: RND(24), svc: r.svc, from: D(-5), to: D(85), issued: D(-6), st: 'active', ver: 1, note: '', scenario: true, hist: [{ d: D(-6), who: 'Pr. Rachid Amrani', t: 'Authorization issued (v1)' }] }
      db.auths.push(auth)
    }
    auth.st = status == 'EXPIRED' ? 'expired' : status == 'SUSPENDED' ? 'suspended' : 'active'
    auth.from = D(-120); auth.to = status == 'EXPIRED' ? D(-15) : D(85)
    auth.note = status == 'SUSPENDED' ? 'Suspended pending identity check.' : ''
  }
  db.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Demo scenario: ' + s[1], res: r.id, ok: 1 })
  return {
    target: status == 'EXPIRED' || status == 'SUSPENDED' ? '/app/auth/' + auth.id : '/app/request/' + r.id,
    label: s[1]
  }
}

/* ---------- dashboard panels ---------- */
const P_PCT = { DRAFT: 8, SUB: 20, REV: 38, CMP: 34, V212: 55, SG: 72, VP: 86, ISS: 100, REJ: 100 }

export function StudentPanel({ db, U, nav }) {
  const m = my_(db, U), open = m.find(r => !['ISS', 'REJ'].includes(r.status)) || m[0]
  const pct = open ? (P_PCT[open.status] || 10) : 100
  const auth = db.auths.filter(a => m.some(r => r.id == a.rid) && stA(a) == 'active').sort((a, b) => a.to > b.to ? 1 : -1)[0]
  const days = auth ? Math.ceil((new Date(auth.to + 'T23:59:59') - Date.now()) / 864e5) : null
  const missing = open ? open.docs.filter(d => d.st != 'ok') : []
  return <div className="grid lg:grid-cols-3 gap-4 mb-4">
    <div className="card p-4 ring-card"><div className="ring" style={{ '--p': String(pct) }}><div><b>{pct}%</b><span>{tr('complete')}</span></div></div><div className="min-w-0"><div className="lbl">{tr('Current request')}</div><b>{open ? open.id : tr('No open request')}</b><div className="text-xs text-slate-500 mt-1">{open ? tr(STU_STATE[stuState(open)][0]) : tr('Start a new request to see your progress here.')}</div>{open ? <button className="btn2 mt-2" onClick={() => nav('/app/request/' + open.id)}>{tr('Continue')}</button> : <button className="btn mt-2" onClick={() => nav('/app/new')}>{tr('New request')}</button>}</div></div>
    <div className="card p-4"><div className="lbl">{tr('Missing documents')}</div>{missing.length ? missing.map(d => <div key={d.kind} className="check-row bad"><I name="alert" size={15} /><span>{tr(d.kind)}</span></div>) : <div className="check-row ok"><I name="checkCircle" size={15} /><span>{tr('All required documents are compliant')}</span></div>}<div className="lbl mt-3">{tr('Checklist')}</div><div className={`check-row ${m.length ? 'ok' : ''}`}><I name={m.length ? 'checkCircle' : 'circle'} size={15} /><span>{tr('Request submitted')}</span></div><div className={`check-row ${auth ? 'ok' : ''}`}><I name={auth ? 'checkCircle' : 'circle'} size={15} /><span>{tr('Authorization issued')}</span></div></div>
    <div className="card p-4"><div className="lbl">{tr('Deadline countdown')}</div>{days === null ? <p className="text-sm text-slate-500">{tr('No active authorization.')}</p> : <><div className={`countdown ${days <= 15 ? 'soon' : ''}`}><b>{Math.max(0, days)}</b><span>{tr('days remaining')}</span></div><div className="text-xs text-slate-500 mt-2">{tr('Expires on')} {fd(auth.to)} · {auth.id}</div><button className="btn2 mt-2" onClick={() => nav('/app/auth/' + auth.id)}>{tr('Open authorization')}</button></>}</div>
  </div>
}

export function StaffPanel({ db, setF, nav }) {
  const open = db.reqs.filter(r => !['ISS', 'REJ'].includes(r.status))
  const over = open.filter(r => r.created < D(-14)), due = open.filter(r => r.created < D(-10) && r.created >= D(-14))
  const avg = open.length ? (open.reduce((s, r) => s + Math.max(0, (Date.now() - new Date(r.created)) / 864e5), 0) / open.length).toFixed(1) : '0.0'
  const top = [...open].sort((a, b) => a.created > b.created ? 1 : -1).slice(0, 4)
  const seeOver = () => { setF({ q: '', st: '', uni: '', svc: '', own: '', sort: 'created', dir: -1, pg: 1, sel: [], spec: 'over' }); nav('/app/requests') }
  return <div className="card p-4 mb-4 ops"><div className="flex justify-between items-start flex-wrap gap-2"><div><div className="lbl">{tr('Operations pulse')}</div><b>{tr('SLA and queue health')}</b></div><button className="btn2" onClick={seeOver}>{tr('See overdue')} ({over.length})</button></div><div className="ops-grid"><div><b>{over.length}</b><span>{tr('Overdue >14 days')}</span></div><div><b>{due.length}</b><span>{tr('Due in 4 days')}</span></div><div><b>{avg} d</b><span>{tr('Average open age')}</span></div><div><b>{open.length}</b><span>{tr('Open requests')}</span></div></div><div className="mt-3 text-sm"><div className="lbl">{tr('Oldest open files')}</div>{top.map(r => <div key={r.id} className="flex justify-between gap-2 border-t py-1.5 cursor-pointer" onClick={() => nav('/app/request/' + r.id)}><span><b>{r.id}</b> · {r.fn} {r.ln}</span><span className={`text-xs ${r.created < D(-14) ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>{Math.max(0, Math.round((Date.now() - new Date(r.created)) / 864e5))} {tr('days')}</span></div>)}{!top.length && <p className="text-sm text-slate-500">{tr('No open requests.')}</p>}</div></div>
}

/* ---------- verification timeline ---------- */
export function VerifyTimeline({ db, auth, request }) {
  const s = stA(auth)
  const steps = [['SUB', tr('Request submitted'), fd(request?.created)], ['REV', tr('Administrative review'), ''], ['V212', tr('Code 212 opinion'), ''], ['SG', tr('Secrétariat général'), ''], ...(db.cfg.vp ? [['VP', tr('Vice-présidence'), '']] : []), ['ISS', tr('Authorization issued'), fd(auth.issued)]]
  const cur = request?.status == 'CMP' ? 'REV' : request?.status == 'REJ' ? null : request?.status
  const ci = steps.findIndex(x => x[0] == cur)
  return <div className="verify-timeline"><div className="lbl">{tr('Verification timeline')}</div>{steps.map((st, i) => { const done = (ci >= 0 && i <= ci) || s == 'active'; return <div key={st[0]} className={`vt-row ${done ? 'done' : ''} ${st[0] == cur ? 'now' : ''}`}><span className="vt-dot">{done ? <I name="check" size={11} /> : i + 1}</span><div><b>{st[1]}</b>{st[2] ? <span>{st[2]}</span> : ''}</div></div> })}<div className={`vt-row ${s == 'active' ? 'done' : 'now'}`}><span className="vt-dot">{s == 'active' ? <I name="check" size={11} /> : <I name="clock" size={11} />}</span><div><b>{tr('Validity period')}</b><span>{fd(auth.from)} → {fd(auth.to)}</span></div></div></div>
}

/* ---------- upload quality ---------- */
export function quality(file) {
  if (!file) return null
  const kb = Math.round((file.size || 0) / 1024)
  if (/^data:application\/pdf/.test(file.data || '')) return { k: 'ok', t: 'Text-based PDF accepted — readable copy.' }
  if (/^data:image\//.test(file.data || '')) return kb < 40 ? { k: 'warn', t: 'Low resolution — upload a sharper photo if possible.' } : { k: 'ok', t: 'Image looks sharp and readable.' }
  return { k: 'warn', t: 'Preview not available — the agent will check this file.' }
}
export function QualityPanel({ files }) {
  const keys = Object.keys(files || {})
  if (!keys.length) return null
  return <div className="card p-3 mt-3 qc-panel"><div className="lbl">{tr('Simulated quality check')}</div>{keys.map(k => { const z = quality(files[k]); return <div key={k} className={`check-row ${z.k == 'ok' ? 'ok' : 'bad'}`}><I name={z.k == 'ok' ? 'checkCircle' : 'alert'} size={15} /><span>{files[k].n} — {tr(z.t)}</span></div> })}<div className="text-xs text-slate-500 mt-1">{tr('Demo only — files stay in your browser.')}</div></div>
}

/* ---------- consent, tour, privacy ---------- */
export function Consent() {
  const f = useFeatures()
  if (f.consent) return null
  return <div id="c212consent" className="consent" role="region" aria-label={tr('Privacy choices')}><div><b>{tr('Your privacy')}</b><p>{tr('This demo stores your requests and files only in this browser. No real account, email or signature is created.')}</p></div><div className="consent-actions"><button className="btn2" onClick={() => setConsent('essential')}>{tr('Essential only')}</button><button className="btn" onClick={() => setConsent('accepted')}>{tr('Accept demo storage')}</button></div></div>
}

const TOUR_STEPS = {
  student: [['Create your first request', 'Use the 6-step wizard and save a draft at any time.', '/app/new'], ['Track your file', 'Follow each status from submission to issuance.', '/app/requests'], ['Download your authorization', 'Your PDF includes a QR code for reception.', '/app/auths'], ['Verify a document', 'Try the public verification page with a demo token.', '/verify']],
  staff: [['Review new requests', 'Triage submissions assigned to your role.', '/app/requests'], ['Use bulk actions', 'Select several requests and assign or export them.', '/app/requests'], ['Watch the SLA', 'Overdue files are flagged after 14 days.', '/app/dash'], ['Switch scenario', 'Use the scenario switcher to preview every state.', '/app/dash']]
}
export function Tour({ role, nav }) {
  const f = useFeatures()
  if (f.tour) return null
  const steps = TOUR_STEPS[role == 'student' ? 'student' : 'staff']
  return <div id="c212tour" className="card tour"><div className="tour-head"><div><b>{tr('Quick tour')}</b><span>{tr('Four steps to get comfortable with the demo')}</span></div><button className="btn2" onClick={dismissTour} aria-label={tr('Dismiss tour')}><I name="x" size={15} /></button></div><ol>{steps.map((s, i) => <li key={s[2]}><span className="tour-n">{i + 1}</span><div><a onClick={() => nav(s[2])}>{tr(s[0])}</a><p>{tr(s[1])}</p></div></li>)}</ol></div>
}

export function usePrivacyMask(active, deps) {
  useEffect(() => {
    const main = document.getElementById('main-content')
    if (!main) return
    const apply = () => {
      main.querySelectorAll('.pii-mask').forEach(el => el.classList.remove('pii-mask'))
      if (!active) return
      main.querySelectorAll('td, .verify-info, .text-sm').forEach(el => {
        const t = el.textContent || ''
        if (/[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s]{8,}|AB\d{5,}/.test(t) && !el.querySelector('input,select,button,a')) el.classList.add('pii-mask')
      })
    }
    apply()
    const mo = new MutationObserver(apply)
    mo.observe(main, { childList: true, subtree: true, characterData: true })
    return () => mo.disconnect()
  }, [active].concat(deps || [])) // eslint-disable-line
}

export const actions = { setTheme, toggleTheme, toggleMask, setConsent, dismissTour, resetTour, copy, copyToken, copyLink, share, printProof, exportData, csvAudit }
