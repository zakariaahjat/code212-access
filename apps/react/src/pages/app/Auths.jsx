import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { SV, fd, stA, my_, nm_, rq_, vurl, qrU } from '../../lib/core.js'
import { ABadge } from '../../components/ui.jsx'
import { generatePDF } from '../../lib/pdf.js'

export default function Auths() {
  const { db, U, AF, setAF, toast, setModal } = useApp()
  const nav = useNavigate()
  const stu = U.role == 'student'
  const qrm = (id) => {
    const a = db.auths.find(x => x.id == id); if (!a) return
    const src = qrU(vurl(a), 8)
    setModal({ cls: '', content: <div className="text-center"><h3 className="font-bold">{a.id}</h3><p className="text-xs text-slate-500 mb-2">Real scannable QR — points to the public verification page.</p><img className="mx-auto my-3 bg-white p-2 rounded-xl border" src={src} width="220" height="220" alt={`QR code ${a.id}`} /><p className="text-xs break-all text-slate-500">{vurl(a)}</p><div className="flex gap-2 justify-center mt-4 flex-wrap"><button className="btn" onClick={() => { const l = document.createElement('a'); l.href = qrU(vurl(a), 12); l.download = a.id + '-qr.gif'; document.body.append(l); l.click(); l.remove(); toast('QR code downloaded') }}><I name="download" size={15} /> Download QR</button><button className="btn2" onClick={() => { setModal(null); nav('/verify/' + a.token) }}>Open verification</button><button className="btn2" onClick={() => setModal(null)}>Close</button></div></div> })
  }

  if (stu) {
    const m = my_(db, U).map(r => r.id)
    const l = db.auths.filter(a => m.includes(a.rid))
    return <Shell title="My authorizations" sub="Issued authorizations and renewals" cr={['My authorizations']}>
      {l.length ? <div className="grid md:grid-cols-2 gap-4">{l.map(a => <div key={a.id} className="card p-5"><div className="flex justify-between"><b>{a.id} <span className="text-xs text-slate-400">v{a.ver}</span></b><ABadge a={a} /></div><div className="flex gap-4 mt-3 items-center"><img src={qrU(vurl(a), 3)} width="96" /><div className="text-sm"><div>{SV[a.svc]}</div><div className="text-xs text-slate-500">{fd(a.from)} to {fd(a.to)}</div><div className="text-xs text-slate-500">Request {a.rid}</div></div></div><div className="flex gap-2 mt-4 flex-wrap"><button className="btn" onClick={() => generatePDF(db, a.id, toast)}>PDF</button><button className="btn2" onClick={() => nav('/app/auth/' + a.id)}>Details</button>{['active', 'expired'].includes(stA(a)) ? <><button className="btn2" onClick={() => nav('/app/auth/' + a.id)}>Extend</button><button className="btn2" onClick={() => nav('/app/auth/' + a.id)}>Renew</button></> : ''}</div></div>)}</div> : <div className="text-center py-14 text-slate-500"><div className="empty-ic"><I name="bookmark" size={36} /></div><b>No authorization yet</b></div>}
    </Shell>
  }

  const D30 = (() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10) })()
  const filt = a => AF == 'all' || (AF == 'soon' ? stA(a) == 'active' && a.to <= D30 : stA(a) == AF)
  const l = db.auths.filter(filt)
  const tabs = [['all', 'All'], ['active', 'Active'], ['expired', 'Expired'], ['suspended', 'Suspended'], ['revoked', 'Revoked'], ['replaced', 'Replaced'], ['soon', 'Expiring ≤30d']]
  return <Shell title="Authorizations" sub="Issued authorizations, validity and lifecycle" cr={['Authorizations']}>
    <div className="flex gap-2 flex-wrap mb-4">{tabs.map(t => <button key={t[0]} className={AF == t[0] ? 'btn' : 'btn2'} onClick={() => setAF(t[0])}>{t[1]} ({db.auths.filter(a => t[0] == 'all' || (t[0] == 'soon' ? stA(a) == 'active' && a.to <= D30 : stA(a) == t[0])).length})</button>)}</div>
    <div className="card ov"><table><thead><tr><th>Authorization</th><th>Student</th><th>Request</th><th>Services</th><th>Start</th><th>End</th><th>Status</th><th>Actions</th></tr></thead><tbody>{l.length ? l.map(a => <tr key={a.id} className="rw"><td><b>{a.id}</b> <span className="text-xs text-slate-400">v{a.ver}</span></td><td>{nm_(db, a)}</td><td>{a.rid}</td><td>{SV[a.svc]}</td><td>{fd(a.from)}</td><td>{fd(a.to)}</td><td><ABadge a={a} /></td><td className="whitespace-nowrap"><button className="btn2" style={{ padding: '.2rem .5rem', minHeight: 30 }} onClick={() => nav('/app/auth/' + a.id)}>View</button> <button className="btn2" style={{ padding: '.2rem .5rem', minHeight: 30 }} onClick={() => qrm(a.id)}>QR</button> <button className="btn2" style={{ padding: '.2rem .5rem', minHeight: 30 }} onClick={() => generatePDF(db, a.id, toast)}>PDF</button></td></tr>) : <tr><td colSpan={8} className="text-center py-10 text-slate-500">No authorizations</td></tr>}</tbody></table></div>
  </Shell>
}
