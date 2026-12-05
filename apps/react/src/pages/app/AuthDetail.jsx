import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Shell, Denied } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { LG } from '../../logos.js'
import { useApp } from '../../lib/store.jsx'
import { SV, fd, stA, rq_, au_, CAN_AUTH, vurl, qrU, sigUrl, sigImg, signaturesFor, pad, D, TD } from '../../lib/core.js'
import { ABadge } from '../../components/ui.jsx'
import { generatePDF } from '../../lib/pdf.js'

function CertPreview({ a, r, db }) {
  const sigs = signaturesFor(r), owner = db.users.find(u => u.email == r.email), photo = owner?.photo || ''
  return <div className="cert">
    <div className="flex justify-between items-start gap-3">
      <div className="flex items-center gap-3 flex-wrap"><img src={LG.men} style={{ height: 58 }} /><img src={LG.uca} style={{ height: 58 }} /><img src={LG.mark} style={{ height: 28 }} /></div>
      <img src={qrU(vurl(a), 3)} width="84" height="84" alt="QR" />
    </div>
    <h3 className="font-bold text-center my-3">Autorisation d'accès au Centre Code 212 et/ou à la Bibliothèque numérique</h3>
    {photo ? <div className="flex justify-center mb-2"><img src={photo} alt="Student photo" className="cert-student-photo" /></div> : null}
    <div className="grid grid-cols-2 gap-x-4 gap-y-1"><b>N° autorisation</b><span>{a.id} (v{a.ver})</span><b>Réf. demande</b><span>{r.id}</span><b>Bénéficiaire</b><span>{r.fn} {r.ln}</span><b>Établissement</b><span>{r.uni}</span><b>Service(s)</b><span>{SV[a.svc]}</span><b>Validité</b><span>{fd(a.from)} to {fd(a.to)}</span><b>Délivrée le</b><span>{fd(a.issued)}</span></div>
    {sigs.length ? <div className="mt-3 grid grid-cols-3 gap-2 border-t pt-2">{sigs.map(s => <div key={s.key} className="text-center"><div className="sig-media"><img src={sigImg(s.key)} alt={`${s.label} signature`} className="sig-sign" /><img src={qrU(sigUrl(a, s.key), 2)} width="52" height="52" alt={s.label} className="sig-qr bg-white p-1 rounded border" /></div><div className="text-[9px] font-semibold leading-tight mt-1">{s.label}</div><div className="text-[8px] text-slate-500">{fd(s.date)}</div></div>)}</div> : null}
    <p className="mt-3 text-[11px] text-slate-500">Usage strictement académique. Respect du règlement intérieur. Vérification : {vurl(a)}<br />Visa: Centre Code 212 · Secrétariat général{db.cfg.vp ? ' · Vice-présidence' : ''} (simulated signature)</p>
  </div>
}

export default function AuthDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { db, U, upd, toast, setModal } = useApp()
  const a = au_(db, id)
  if (!a) return <Shell title="Not found" sub="" cr={['404']}><div className="card text-center p-12"><div className="ic-xl"><I name="compass" size={40} /></div><h2 className="font-bold text-lg mt-2">404 — Not found</h2><button className="btn mt-4" onClick={() => nav('/app/dash')}>Back</button></div></Shell>
  const r = rq_(db, a.rid)
  if (U.role == 'student' && r.email != U.email) return <Denied />
  const vs = db.auths.filter(x => x.rid == a.rid).sort((x, y) => x.ver - y.ver)
  const s = stA(a)
  const ca = CAN_AUTH.includes(U.role) && ['active', 'expired', 'suspended'].includes(s)

  const qrm = () => {
    const src = qrU(vurl(a), 8)
    setModal({ content: <div className="text-center"><h3 className="font-bold">{a.id}</h3><p className="text-xs text-slate-500 mb-2">Real scannable QR — points to the public verification page.</p><img className="mx-auto my-3 bg-white p-2 rounded-xl border" src={src} width="220" height="220" alt={`QR code ${a.id}`} /><p className="text-xs break-all text-slate-500">{vurl(a)}</p><div className="flex gap-2 justify-center mt-4 flex-wrap"><button className="btn" onClick={() => { const l = document.createElement('a'); l.href = qrU(vurl(a), 12); l.download = a.id + '-qr.gif'; document.body.append(l); l.click(); l.remove(); toast('QR code downloaded') }}><I name="download" size={15} /> Download QR</button><button className="btn2" onClick={() => { setModal(null); nav('/verify/' + a.token) }}>Open verification</button><button className="btn2" onClick={() => setModal(null)}>Close</button></div></div> })
  }

  const ask = (title, lbl, cb, cmt = true) => {
    let v = ''
    setModal({ content: <div><h3 className="font-bold text-lg mb-2">{title}</h3><label className="lbl">{lbl}</label>{cmt ? <textarea className="in" rows={3} defaultValue="" onChange={e => v = e.target.value} /> : <input className="in" defaultValue="" onChange={e => v = e.target.value} />}<div className="flex gap-2 justify-end mt-4"><button className="btn2" onClick={() => setModal(null)}>Cancel</button><button className="btn" onClick={() => { if (!v.trim()) return toast('This field is required', 1); setModal(null); cb(v.trim()) }}>Confirm</button></div></div> })
  }

  const authAct = (k) => {
    const rep = (from, to, lbl) => {
      let newId = ''
      upd(ndb => {
        const aa = ndb.auths.find(x => x.id == id); const rr = ndb.reqs.find(x => x.id == aa.rid)
        aa.st = 'replaced'; aa.hist.push({ d: TD(), who: U.name, t: 'Replaced by new version (' + lbl + ')' })
        newId = 'AUT-2026-' + pad(ndb.auths.length + 1, 4)
        const n = Object.assign({}, aa, { id: newId, token: (crypto.getRandomValues ? [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('') : 't' + Date.now()), from, to, issued: TD(), st: 'active', ver: aa.ver + 1, hist: [{ d: TD(), who: U.name, t: 'Version ' + (aa.ver + 1) + ' issued — ' + lbl }] })
        ndb.auths.push(n)
        ndb.notifs.unshift({ id: Date.now() + Math.random(), to: rr.email, cat: 'Authorization', t: 'Authorization updated: ' + n.id + ' (' + lbl + ')', rid: rr.id, d: TD(), read: 0 })
        ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: lbl, res: n.id, ok: 1 })
      })
      toast(lbl + ' — new version ' + newId); nav('/app/auth/' + newId)
    }
    if (k == 'ext') { const x = new Date(a.to); x.setDate(x.getDate() + 30); return rep(a.from, x.toISOString().slice(0, 10), 'Extension +30 days') }
    if (k == 'ren') return rep(TD() < a.to ? a.to : TD(), D(db.cfg.def), 'Renewal (' + db.cfg.def + ' days)')
    if (k == 'react') { upd(ndb => { const aa = ndb.auths.find(x => x.id == id); const rr = ndb.reqs.find(x => x.id == aa.rid); aa.st = 'active'; aa.hist.push({ d: TD(), who: U.name, t: 'Reactivated' }); ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Authorization reactivated', res: aa.id, ok: 1 }); ndb.notifs.unshift({ id: Date.now() + Math.random(), to: rr.email, cat: 'Authorization', t: 'Authorization ' + aa.id + ' reactivated.', rid: rr.id, d: TD(), read: 0 }) }); toast('Reactivated'); return }
    ask(k == 'sus' ? 'Suspend authorization' : 'Revoke authorization', 'Reason (mandatory, shared with the student)', v => { upd(ndb => { const aa = ndb.auths.find(x => x.id == id); const rr = ndb.reqs.find(x => x.id == aa.rid); aa.st = k == 'sus' ? 'suspended' : 'revoked'; aa.note = v; aa.hist.push({ d: TD(), who: U.name, t: (k == 'sus' ? 'Suspended: ' : 'Revoked: ') + v }); ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: k == 'sus' ? 'Authorization suspended' : 'Authorization revoked', res: aa.id, ok: 1 }); ndb.notifs.unshift({ id: Date.now() + Math.random(), to: rr.email, cat: 'Authorization', t: 'Authorization ' + aa.id + ' ' + (k == 'sus' ? 'suspended' : 'revoked') + ': ' + v, rid: rr.id, d: TD(), read: 0 }) }); toast('Done') })
  }

  const renew = (k) => {
    ask(k == 'ext' ? 'Request an extension' : 'Request a renewal', 'Justification', v => {
      let newId = ''
      upd(ndb => {
        const aa = ndb.auths.find(x => x.id == id); const o = ndb.reqs.find(x => x.id == aa.rid)
        newId = 'ACC-2026-' + pad(ndb.reqs.length + 1, 5)
        const nr = Object.assign({}, JSON.parse(JSON.stringify(o)), { id: newId, status: 'SUB', created: TD(), upd: TD(), closed: null, owner: '', kind: k == 'ext' ? 'Extension' : 'Renewal', of: aa.id, reason: v, from: aa.to, to: D(dbRefFallback(ndb).cfg.def + 30), grant: null, notes: [], docs: o.docs.map(d => Object.assign({}, d, { st: 'pending' })), hist: [{ d: TD(), who: U.name, role: 'Student', from: '', to: 'SUB', t: (k == 'ext' ? 'Extension' : 'Renewal') + ' request linked to ' + aa.id + ' (RG-15)', vis: 1 }] })
        ndb.reqs.push(nr)
        ndb.notifs.unshift({ id: Date.now() + Math.random(), to: 'role:agent', cat: 'Workflow', t: 'New ' + nr.kind.toLowerCase() + ' request ' + nr.id, rid: nr.id, d: TD(), read: 0 })
        ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: nr.kind + ' request', res: nr.id, ok: 1 })
      })
      toast((k == 'ext' ? 'Extension' : 'Renewal') + ' request ' + newId + ' submitted'); nav('/app/request/' + newId)
    })
  }
  function dbRefFallback(ndb) { return ndb }

  return <Shell title={a.id} sub={'Authorization for ' + r.fn + ' ' + r.ln} cr={[['auths', 'Authorizations'], a.id]}>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-4">
        <div className="card p-5"><div className="flex justify-between flex-wrap gap-2 mb-3"><b>Document preview</b><div className="flex gap-2"><button className="btn" onClick={() => generatePDF(db, a.id, toast)}>Download PDF</button><button className="btn2" onClick={qrm}>QR code</button></div></div><CertPreview a={a} r={r} db={db} /></div>
        <div className="card p-5"><h3 className="font-bold mb-3">Version history</h3>{vs.map(v => <div key={v.id}><div className="flex justify-between text-sm border-t py-2 gap-2 flex-wrap"><span><b>v{v.ver}</b> {v.id} · {fd(v.from)} to {fd(v.to)}</span><ABadge a={v} /></div>{v.hist.map((h, i) => <div key={i} className="text-xs text-slate-500 ml-3">{fd(h.d)}{U.role == 'student' ? '' : ' · ' + h.who} — {h.t}</div>)}</div>)}</div>
      </div>
      <div className="space-y-4">
        <div className="card p-5 text-sm space-y-2"><div className="lbl">Status</div><ABadge a={a} />{a.note ? <div className="text-xs text-slate-500">{a.note}</div> : ''}<div className="lbl pt-2">Beneficiary</div>{r.fn} {r.ln} · {r.uni}<div className="lbl pt-2">Request</div><a className="cursor-pointer" style={{ color: '#AF3485' }} onClick={() => nav('/app/request/' + r.id)}>{r.id}</a><div className="lbl pt-2">Issued</div>{fd(a.issued)}</div>
        {ca ? <div className="card p-5 space-y-2"><b>Administrative actions</b>{s != 'suspended' ? <><button className="btn2 w-full justify-center" onClick={() => authAct('ext')}>Extend (+30 days)</button><button className="btn2 w-full justify-center" onClick={() => authAct('ren')}>Renew ({db.cfg.def} days)</button><button className="btn2 w-full justify-center" onClick={() => authAct('sus')}>Suspend</button></> : <button className="btn w-full justify-center" onClick={() => authAct('react')}>Reactivate</button>}<button className="btn3 w-full justify-center" onClick={() => authAct('rev')}>Revoke</button></div> : ''}
        {U.role == 'student' && ['active', 'expired'].includes(s) ? <div className="card p-5 space-y-2"><b>Request change</b><button className="btn2 w-full justify-center" onClick={() => renew('ext')}>Request extension</button><button className="btn2 w-full justify-center" onClick={() => renew('ren')}>Request renewal</button></div> : ''}
        <div className="card p-5 text-sm"><b>Public verification</b><p className="text-xs text-slate-500 my-2 break-all">{vurl(a)}</p><button className="btn2" onClick={() => nav('/verify/' + a.token)}>Open public page</button></div>
      </div>
    </div>
  </Shell>
}
