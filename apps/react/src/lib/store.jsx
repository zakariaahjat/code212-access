import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { D, TD, K, UK, LS, RND, TOK, ST, AS, SV, RO, NAV, CAN_AUTH, LV, seed, FDB, readFile, fd, stA, pad, vurl, qrU, rq_, au_, nm_, myN_, my_ } from './core'
import { LG } from '../logos.js'
import { tr } from './i18n.jsx'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const clone = v => JSON.parse(JSON.stringify(v))
const saveLS = db => { try { LS.setItem(K, JSON.stringify(db)) } catch (e) {} }

export function StoreProvider({ children }) {
  const nav = useNavigate()
  const loc = useLocation()
  const [db, setDb] = useState(() => {
    try {
      const raw = LS.getItem(K)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.users && parsed.reqs && parsed.cfg) {
          if (parsed.ref && JSON.stringify(parsed.ref.levels) === JSON.stringify(['Licence 3', 'Master 1', 'Master 2', 'Doctorat'])) parsed.ref.levels = LV
          return parsed
        }
      }
    } catch (e) {}
    return seed()
  })
  const [uid, setUid] = useState(() => LS.getItem(UK) || '')
  const [toasts, setToasts] = useState([])
  const [modal, setModal] = useState(null) // {title,body,actions,cls} or custom jsx string? better structured
  const [DD, setDD] = useState('')
  const [SBc, setSBc] = useState(false)
  const [F, setF] = useState({ q: '', st: '', uni: '', svc: '', own: '', sort: 'created', dir: -1, pg: 1, sel: [], spec: '' })
  const [AF, setAF] = useState('all')
  const [NF, setNF] = useState('All')
  const [ST_, setST_] = useState('gen')
  const [AU, setAU] = useState('')
  const [UF, setUF] = useState('')
  const [W, setW] = useState(() => {
    let d = {}, f = {}
    try { d = JSON.parse(LS.getItem('c212d') || '{}') } catch (e) {}
    try { const sf = JSON.parse(LS.getItem('c212f') || '{}'); Object.entries(sf).forEach(([k, v]) => f[k] = { n: v.n, size: v.size, fid: v.fid || '', img: '', data: '' }) } catch (e) {}
    return { s: 0, d, f, e: {}, ok: 0 }
  })
  const dbRef = useRef(db); dbRef.current = db
  const uidRef = useRef(uid); uidRef.current = uid
  const U = db.users.find(u => u.id == uid) || null
  const URef = useRef(U); URef.current = U

  useEffect(() => { saveLS(db) }, [db])
  useEffect(() => { document.documentElement.classList.add('js') }, [])
  useEffect(() => { // restore draft files
    (async () => {
      let n = 0; const f = { ...W.f }; let changed = false
      for (const [k, v] of Object.entries(f)) { if (!v.fid || v.data) continue; const d = await FDB.get(v.fid); if (d) { f[k] = { ...v, data: d, img: d.startsWith('data:image/') ? d : '' }; n++; changed = true } }
      if (changed) setW(w => ({ ...w, f }))
    })()
  }, []) // eslint-disable-line

  const persistDraft = (nw = W) => { try { LS.setItem('c212d', JSON.stringify(nw.d)); LS.setItem('c212f', JSON.stringify(Object.fromEntries(Object.entries(nw.f).map(([k, v]) => [k, { n: v.n, size: v.size, fid: v.fid || '' }])))) } catch (e) {} }
  const save = (ndb) => { setDb(ndb); saveLS(ndb) }
  const upd = fn => { setDb(prev => { const n = clone(prev); fn(n); saveLS(n); return n }) }

  const go = (h) => {
    const p = h.replace(/^#/, '')
    nav(p)
  }
  const toast = (m, e) => { const id = Date.now() + Math.random(); setToasts(t => [...t.slice(-4), { id, m: tr(m), e }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200) }
  const log = (ndb, a, res, ok = 1) => { const u = URef.current; ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: u ? u.name : 'Public visitor', a, res: res || '—', ok }) }
  const notify = (ndb, to, cat, t, rid) => { ndb.notifs.unshift({ id: Date.now() + Math.random(), to, cat, t, rid, d: TD(), read: 0 }) }

  useEffect(() => {
    const h = e => toast(e.detail && e.detail.m, e.detail && e.detail.e)
    window.addEventListener('c212toast', h)
    return () => window.removeEventListener('c212toast', h)
  }, []) // eslint-disable-line

  const login = (id) => { const u = dbRef.current.users.find(x => x.id == id); if (!u) return; LS.setItem(UK, id); setUid(id); upd(ndb => { log(ndb, 'Demo sign-in (' + RO[u.role] + ')') }); setDD(''); go('/app/dash') }
  const logout = () => { LS.removeItem(UK); setUid(''); setDD(''); go('/') }
  const resetDemo = async () => { if (!confirm(tr('Reset all demo data?'))) return; await FDB.clear(); const ndb = seed(); setDb(ndb); saveLS(ndb); LS.removeItem('c212d'); LS.removeItem('c212f'); setW({ s: 0, d: {}, f: {}, e: {}, ok: 0 }); toast('Demo data reset'); go('/app/dash') }

  const T = (r, ro) => { const vp = dbRef.current.cfg.vp; const m = { SUB: { agent: [['REV', 'Take charge & start review']] }, REV: { agent: [['V212', 'Send administrative opinion to Director'], ['CMP', 'Request additional information']] }, V212: { director: [['SG', 'Approve Code 212 opinion to Secrétaire général'], ['CMP', 'Request additional information'], ['REJ', 'Reject']] }, SG: { sg: [[vp ? 'VP' : 'ISS', 'Approve' + (vp ? ' and forward to Vice-président' : ' & issue authorization')], ['REV', 'Return for review'], ['REJ', 'Reject']] }, VP: { vp: [['ISS', 'Final approval & issue authorization'], ['REV', 'Return for review'], ['REJ', 'Reject']] } }; return (m[r.status] || {})[ro] || [] }

  // We'll expose many actions through context. To keep it manageable, attach to a single object.
  const api = useMemo(() => ({
    db, setDb, save, upd, U, uid, toasts, toast, setToasts, modal, setModal, DD, setDD, SBc, setSBc, F, setF, AF, setAF, NF, setNF, ST_, setST_, AU, setAU, UF, setUF, W, setW, persistDraft, go, login, logout, resetDemo, T,
    log, notify, LS, dbRef, URef
  }), [db, uid, toasts, modal, DD, SBc, F, AF, NF, ST_, AU, UF, W]) // eslint-disable-line
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
