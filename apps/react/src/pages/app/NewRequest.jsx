import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { SV, TD, pad, FDB, readFile } from '../../lib/core.js'
import { QualityPanel } from '../../lib/features.jsx'

const REQ = k => !['lab'].includes(k)

export default function NewRequest() {
  const { db, U, W, setW, persistDraft, toast, upd } = useApp()
  const nav = useNavigate()
  const d = W.d
  useEffect(() => { if (!d.email && U) setW(w => ({ ...w, d: { ...w.d, email: U.email, fn: w.d.fn || U.name.split(' ')[0], ln: w.d.ln || U.name.split(' ').slice(1).join(' ') } })) }, []) // eslint-disable-line

  const WF = () => [['Personal information', [['fn', 'First name'], ['ln', 'Last name'], ['dob', 'Date of birth', 'date'], ['cin', 'CIN or passport number'], ['tel', 'Phone number', 'tel'], ['email', 'Email address', 'email']]], ['Academic information', [['country', 'Country', 'sel', db.ref.countries], ['uni', 'University', 'sel', db.ref.unis], ['fac', 'Faculty or institution'], ['sn', 'Student number'], ['field', 'Field of study'], ['level', 'Academic level', 'sel', db.ref.levels], ['year', 'Academic year', 'sel', ['2026/2027', '2025/2026']]]], ['Requested services', []], ['Period & motivation', [['from', 'Requested start date', 'date'], ['to', 'Requested end date', 'date'], ['reason', 'Reason for access', 'ta'], ['project', 'Project or academic work', 'ta'], ['lab', 'Supervisor / laboratory (optional)']]], ['Documents', []], ['Declaration & confirmation', []]]
  const w = WF(), s = W.s

  const vS = (si) => { const e = {}; const ww = WF()[si]; ww[1].forEach(f => { const v = (W.d[f[0]] || '').trim(); if (!v && REQ(f[0])) e[f[0]] = 'Required'; else if (f[2] == 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) e[f[0]] = 'Invalid email'; else if (f[2] == 'tel' && v && !/^\+?[\d\s]{8,}$/.test(v)) e[f[0]] = 'Invalid phone' }); if (si == 2 && !W.d.svc) e.svc = 'Choose a service'; if (si == 3 && W.d.from && W.d.to && W.d.to <= W.d.from) e.to = 'End date must be after start'; if (si == 3 && W.d.from && W.d.from < TD()) e.from = 'Start date cannot be in the past'; if (si == 4) { if (!W.f.cin) e.cin = 'CIN or passport is required (RG-03)'; if (!W.f.card) e.card = 'Valid student card is required (RG-03)' } if (si == 5 && !W.d.ok) e.ok = 'You must accept the declaration'; return e }
  const saveDraft = (nw) => { const n = nw || W; persistDraft(n); toast('Draft saved') }
  const wi = (k, v) => setW(p => ({ ...p, d: { ...p.d, [k]: v } }))
  const wn = () => { const e = vS(W.s); setW(p => ({ ...p, e })); if (Object.keys(e).length) return; setW(p => { const n = { ...p, s: p.s + 1, e: {} }; persistDraft(n); return n }); window.scrollTo(0, 0) }
  const wp = () => setW(p => ({ ...p, s: p.s - 1, e: {} }))
  const wg = si => setW(p => ({ ...p, s: si, e: {} }))
  const rm = k => { if (W.f[k]?.fid) FDB.del(W.f[k].fid); setW(p => { const f = { ...p.f }; delete f[k]; const n = { ...p, f }; persistDraft(n); return n }) }
  const file = async (k, input) => {
    const f = input.files[0]; if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    let err = ''; if (!db.cfg.fmt.includes(ext)) err = 'Format not allowed (' + db.cfg.fmt.join(', ') + ')'; else if (f.size > db.cfg.mb * 1048576) err = 'File exceeds ' + db.cfg.mb + ' MB'
    if (err) { setW(p => ({ ...p, e: { ...p.e, [k]: err } })); return }
    const old = W.f[k]; if (old?.fid) FDB.del(old.fid)
    const fid = 'f' + [...crypto.getRandomValues(new Uint8Array(14))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('')
    let data; try { data = await readFile(f); await FDB.put(fid, data) } catch (e) { setW(p => ({ ...p, e: { ...p.e, [k]: 'This file could not be read' } })); return }
    setW(p => { const nf = { ...p.f, [k]: { n: f.name, size: f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.ceil(f.size / 1024) + ' KB', fid, data, img: data.startsWith('data:image/') ? data : '' } }; const n = { ...p, f: nf, e: { ...p.e, [k]: '' } }; persistDraft(n); return n })
  }
  const wsub = () => {
    for (let si = 0; si < 6; si++) { const e = vS(si); if (Object.keys(e).length) { setW(p => ({ ...p, s: si, e })); toast('Please complete step ' + (si + 1), 1); return } }
    const dd = W.d; let newId = ''
    upd(ndb => {
      newId = 'ACC-2026-' + pad(ndb.reqs.length + 1, 5)
      ndb.reqs.push(Object.assign({}, dd, { id: newId, status: 'SUB', created: TD(), upd: TD(), owner: '', docs: [{ n: W.f.cin.n, kind: 'CIN / Passport', size: W.f.cin.size, fid: W.f.cin.fid || '', st: 'pending', obs: '' }, { n: W.f.card.n, kind: 'Student card', size: W.f.card.size, fid: W.f.card.fid || '', st: 'pending', obs: '' }], decl: { at: new Date().toISOString(), v: 'v1.0' }, hist: [{ d: TD(), who: dd.fn + ' ' + dd.ln, role: 'Student', from: '', to: 'SUB', t: 'Request submitted', vis: 1 }], notes: [] }))
      ndb.notifs.unshift({ id: Date.now() + Math.random(), to: U.email, cat: 'Status', t: 'Request ' + newId + ' submitted. A confirmation email was sent (simulated).', rid: newId, d: TD(), read: 0 })
      ndb.notifs.unshift({ id: Date.now() + Math.random() + 1, to: 'role:agent', cat: 'Workflow', t: 'New request ' + newId + ' awaits review.', rid: newId, d: TD(), read: 0 })
      ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Request submitted', res: newId, ok: 1 })
    })
    setW({ s: 0, d: {}, f: {}, e: {}, ok: 0 }); try { localStorage.removeItem('c212d'); localStorage.removeItem('c212f') } catch (e) {}
    nav('/app/done/' + newId)
  }

  const fld = (f) => { const [k, l, t, o] = f; const v = d[k] || ''; const e = W.e[k]; const c = 'in' + (e ? ' bad' : ''); return <div key={k} className={t == 'ta' ? 'md:col-span-2' : ''}><label className="lbl">{l}{REQ(k) ? ' *' : ''}</label>{t == 'sel' ? <select className={c} value={v} onChange={e => wi(k, e.target.value)}><option value="">Select…</option>{o.map(x => <option key={x} value={x} data-i18n-skip={k == 'level' ? '' : undefined}>{x}</option>)}</select> : t == 'ta' ? <textarea className={c} rows={3} value={v} onChange={e => wi(k, e.target.value)}></textarea> : <input className={c} type={t || 'text'} value={v} onChange={e => wi(k, e.target.value)} />}{e ? <div className="err">{e}</div> : ''}</div> }

  const step = w.map((x, i) => <div key={i} className={`flex items-center gap-2 ${i < 5 ? 'flex-1' : ''} min-w-0`}><div className={`stp ${i == s ? 'on' : i < s ? 'dn' : ''}`}>{i < s ? <I name="check" size={14} /> : i + 1}</div><span className={`text-xs hidden xl:inline ${i == s ? 'font-semibold' : 'text-slate-500'} whitespace-nowrap`}>{x[0]}</span>{i < 5 ? <div className="flex-1 h-px bg-slate-200 hidden sm:block"></div> : ''}</div>)
  let b = null
  if (s == 2) b = <><div className="grid md:grid-cols-3 gap-3">{Object.entries(SV).map(([k, l]) => <label key={k} className={`card p-4 cursor-pointer ${d.svc == k ? 'ring-2 ring-[#AF3485]' : ''}`}><input type="radio" name="sv" checked={d.svc == k} onChange={() => wi('svc', k)} /> <b className="ml-1">{l}</b><div className="text-xs text-slate-500 mt-1">{k == 'both' ? 'Physical access and digital resources' : k == 'code212' ? 'Workspaces, labs and equipment' : 'E-books, journals and databases'}</div></label>)}</div>{W.e.svc ? <div className="err">{W.e.svc}</div> : ''}</>
  else if (s == 4) b = <div className="grid md:grid-cols-2 gap-4">{[['cin', 'CIN or passport'], ['card', 'Valid student card']].map(([k, l]) => { const f = W.f[k]; return <div key={k} className="card p-4"><div className="font-semibold text-sm mb-2">{l} *</div>{f ? <div className="flex gap-3 items-center">{f.img ? <img src={f.img} className="w-16 h-16 object-cover rounded-lg" /> : <div className="w-16 h-16 rounded-lg bg-slate-100 grid place-items-center"><I name="fileText" size={24} /></div>}<div className="text-sm min-w-0"><div className="truncate">{f.n}</div><div className="text-xs text-slate-500">{f.size}</div><label className="text-xs text-[#AF3485] cursor-pointer">Replace<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png" onChange={e => file(k, e.target)} /></label> · <a className="text-xs text-red-600 cursor-pointer" onClick={() => rm(k)}>Remove</a></div></div> : <label className="dz block border-2 border-dashed rounded-xl p-6 text-center text-sm text-slate-500 cursor-pointer" onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('over') }} onDragLeave={e => e.currentTarget.classList.remove('over')} onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('over'); file(k, { files: e.dataTransfer.files }) }}><div className="upload-ic"><I name="upload" size={26} /></div>Drag & drop or click to upload<br />({db.cfg.fmt.join(', ').toUpperCase()} · max {db.cfg.mb} MB)<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png" onChange={e => file(k, e.target)} /></label>}{W.e[k] ? <div className="err">{W.e[k]}</div> : ''}</div> })}</div>
  else if (s == 5) { const rows = w.slice(0, 4).flatMap((x, i) => x[1].map(f => [f[0], f[1], i])).concat([['svc', 'Services', 2]]); b = <><div className="card p-4 bg-slate-50 text-sm"><b>Institutional commitment (v1.0)</b><ul className="list-disc ml-5 mt-1 space-y-1"><li>I certify that the information provided is accurate and complete.</li><li>I will comply with the Code 212 Center internal rules and the Digital Library terms of use.</li><li>I will use the services for academic purposes only, respect copyright and never share my credentials.</li></ul></div><label className="flex gap-2 items-start mt-3 text-sm"><input type="checkbox" checked={!!d.ok} onChange={e => wi('ok', e.target.checked)} className="mt-1" /> I accept the declaration above. Date and text version will be recorded.</label>{W.e.ok ? <div className="err">{W.e.ok}</div> : ''}<h4 className="font-semibold mt-5 mb-2">Summary</h4><div className="grid md:grid-cols-2 gap-x-6 text-sm">{rows.map(([k, l, i]) => <div key={k} className="flex justify-between border-b py-1.5 gap-2"><span className="text-slate-500">{l}</span><span className="text-right">{k == 'svc' ? SV[d.svc] || '—' : d[k] || '—'} <a className="text-[#AF3485] cursor-pointer text-xs" onClick={() => wg(i)}>edit</a></span></div>)}<div className="py-1.5 text-slate-500">Documents: {W.f.cin ? <><I name="check" size={14} /> ID</> : <><I name="x" size={14} /> ID</>} · {W.f.card ? <><I name="check" size={14} /> Card</> : <><I name="x" size={14} /> Card</>} <a className="text-[#AF3485] cursor-pointer text-xs" onClick={() => wg(4)}>edit</a></div></div></> }
  else b = <div className="grid md:grid-cols-2 gap-4">{w[s][1].map(f => fld(f))}</div>

  return <Shell title="New access request" sub="Complete the 6 steps — your draft is saved automatically on request" cr={['New request']}>
    <div className="card p-5 fade">
      <div className="pbar"><i style={{ width: ((s + 1) / 6 * 100) + '%' }}></i></div>
      <div className="flex items-center gap-1 sm:gap-2 mb-6 overflow-x-auto pb-1">{step}</div>
      <h3 className="font-bold mb-4">Step {s + 1} — {w[s][0]}</h3>
      {b}
      {s == 4 && <QualityPanel files={W.f} />}
      <div className="flex justify-between mt-6 flex-wrap gap-2">
        <button className="btn2" disabled={!s} style={s ? {} : { opacity: .4 }} onClick={wp}><I name="arrowLeft" size={15} /> Previous</button>
        <div className="flex gap-2 flex-wrap justify-end"><button className="btn2" onClick={() => saveDraft()}>Save draft</button>{s < 5 ? <button className="btn" onClick={wn}>Next <I name="arrowRight" size={15} /></button> : <button className="btn" onClick={wsub}>Submit request</button>}</div>
      </div>
    </div>
  </Shell>
}
