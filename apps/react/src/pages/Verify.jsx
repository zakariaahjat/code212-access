import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { I } from '../lib/icons.jsx'
import { LG } from '../logos.js'
import { useApp } from '../lib/store.jsx'
import { SV, fd, stA, rq_, SIG_ROLES, signaturesFor } from '../lib/core.js'
import { tr, locale } from '../lib/i18n.jsx'
import { copyToken, copyLink, share, printProof, VerifyTimeline } from '../lib/features.jsx'

export default function Verify() {
  const { token } = useParams()
  const nav = useNavigate()
  const { db } = useApp()
  const [val, setVal] = useState(token || '')
  const t = token || ''
  const a = db.auths.find(x => x.token == t)
  const signKey = (() => { try { return new URLSearchParams(location.search).get('sign') } catch (e) { return null } })()
  const signRole = SIG_ROLES.find(x => x.key == signKey)
  const demo = [['active', 'Valid'], ['expired', 'Expired'], ['suspended', 'Suspended'], ['revoked', 'Revoked'], ['replaced', 'Replaced']].map(([s, l]) => {
    const x = db.auths.find(y => stA(y) == s)
    return x ? <button key={s} className="btn2" style={{ padding: '.25rem .7rem', minHeight: 32 }} onClick={() => nav('/verify/' + x.token)}>{l}</button> : null
  })

  let res = null
  if (t) {
    if (!a) res = <div className="card p-6 text-center mt-5 border-slate-300"><div className="ic-xl"><I name="question" size={40} /></div><h3 className="font-bold text-lg">Not found</h3><p className="text-sm text-slate-500">No authorization matches this reference.</p></div>
    else {
      const s = stA(a), r = rq_(db, a.rid)
      const C = { active: ['#15966A', 'checkCircle', tr('Valid authorization')], expired: ['#748097', 'clock', tr('Authorization expired')], suspended: ['#E7A33E', 'pause', tr('Authorization suspended')], revoked: ['#D94A55', 'ban', tr('Authorization revoked')], replaced: ['#7c5cdb', 'refresh', tr('Replaced by a newer version')] }[s]
      const now = new Date(), presented = now.toLocaleString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      const expD = new Date(a.to + 'T23:59:59'), msLeft = expD - now, daysLeft = Math.ceil(msLeft / 864e5)
      const expTxt = msLeft >= 0 ? `${fd(a.to)} (${daysLeft} ${tr('days')} ${tr('remaining')})` : `${fd(a.to)} (${tr('expired')} ${Math.abs(daysLeft)} ${tr('days')} ${tr('ago')})`
      const rows = [['Authorization reference', a.id + ' (v' + a.ver + ')'], ['Request reference', r?.id || a.rid || '—'], ['Status', C[2]], ['Beneficiary', r ? (r.fn + ' ' + r.ln) : '—'], ['Email', r?.email || '—'], ['CIN / Passport', r?.cin || '—'], ['Phone', r?.tel || '—'], ['Date of birth', r?.dob ? fd(r.dob) : '—'], ['Country', r?.country || '—'], ['Establishment', r?.uni || '—'], ['Faculty / Institution', r?.fac || '—'], ['Student number', r?.sn || '—'], ['Field of study', r?.field || '—'], ['Academic level', r?.level || '—'], ['Academic year', r?.year || '—'], ['Service(s)', SV[a.svc] || a.svc || '—'], ['Issued on', fd(a.issued)], ['Valid from', fd(a.from)], ['Expires on', expTxt], ['Verified / presented at', presented]]
      res = <div className="card p-6 mt-5" style={{ border: '2px solid ' + C[0] }}>
        <div className="text-center"><div className="pop ic-xl"><I name={C[1]} size={40} /></div><h3 className="font-bold text-lg" style={{ color: C[0] }}>{C[2]}</h3><p className="text-xs text-slate-500 mt-1">Scanned/verified on {presented}</p></div>
        {signRole && signaturesFor(r).some(s => s.key == signRole.key) ? <div className="mt-3 rounded-xl p-3 text-sm text-center" style={{ background: '#AF348512', border: '1px solid #AF348530' }}><div className="text-xs text-slate-500">Signature</div><b style={{ color: '#AF3485' }}>{tr(signRole.label)}</b></div> : null}
        <div className="mt-4 rounded-xl p-3 text-sm" style={{ background: C[0] + '12', border: '1px solid ' + C[0] + '30' }}><div className="flex items-center gap-2 font-semibold" style={{ color: C[0] }}><I name="clock" size={15} /> Expiry: {expTxt}</div></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm mt-4">{rows.map(([k, v]) => <div key={k} className="py-2 border-b border-slate-100"><div className="text-slate-500 text-xs">{k}</div><div className="font-semibold break-words">{String(v)}</div></div>)}</div>
        <VerifyTimeline db={db} auth={a} request={r} />
        <p className="text-[11px] text-slate-400 mt-4 no-print">Verification page for testing/demo. The QR code is not an electronic signature.</p>
      </div>
    }
  }

  return <div className="max-w-2xl mx-auto px-4 py-6">
    <div className="rounded-2xl p-4 mb-4 text-center" style={{ background: 'var(--navy)' }}><img className="logo-intro" src={LG.l212} alt="CODE 212" style={{ height: 38, margin: 'auto' }} /><div className="text-xs mt-2" style={{ color: '#e8c9de' }}>Authorization verification</div></div>
    <div className="card p-4">
      <label className="lbl">Verification token</label>
      <div className="flex gap-2"><input id="vt" className="in" placeholder="Paste or scan a token" value={val} onChange={e => setVal(e.target.value)} /><button className="btn" onClick={() => nav('/verify/' + (val.trim() || 'unknown'))}>Verify</button></div>
      <div className="mt-3 text-xs text-slate-500">Demo tokens:</div>
      <div className="flex gap-1 flex-wrap mt-1">{demo}<button className="btn2" style={{ padding: '.25rem .7rem', minHeight: 32 }} onClick={() => nav('/verify/invalid-token')}>Not found</button></div>
    </div>
    {a && <div className="verify-actions no-print">
      <button className="btn2" onClick={() => copyToken(t)}><I name="copy" size={15} /> {tr('Copy token')}</button>
      <button className="btn2" onClick={() => copyLink(t)}><I name="link" size={15} /> {tr('Copy link')}</button>
      <button className="btn2" onClick={() => share(t)}><I name="share" size={15} /> {tr('Share')}</button>
      <button className="btn2" onClick={() => printProof()}><I name="fileText" size={15} /> {tr('Print proof')}</button>
    </div>}
    {res}
    <div className="text-center mt-5"><a className="text-sm cursor-pointer" style={{ color: '#AF3485' }} onClick={() => nav('/')}><I name="arrowLeft" size={15} /> Back to portal</a><img src={LG.uca} alt="UCA" style={{ height: 64, margin: '14px auto 0' }} /></div>
  </div>
}
