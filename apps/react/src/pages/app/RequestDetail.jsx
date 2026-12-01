import React, { useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Shell, Denied } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { ST, SV, RO, fd, stA, rq_, au_, CAN_AUTH, vurl, qrU, pad, D, TD, T, FDB, readFile } from '../../lib/core.js'
import { SBadge, ABadge, Badge } from '../../components/ui.jsx'
import { generatePDF } from '../../lib/pdf.js'

export default function RequestDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { db, U, upd, toast, setModal, dbRef } = useApp()
  const r = rq_(db, id)
  const [cm, setCm] = useState('')
  const [vis, setVis] = useState(false)
  const [nt, setNt] = useState('')
  const [nv, setNv] = useState(false)
  const [cf, setCf] = useState(null)
  const obsRefs = useRef({})
  const gRef = useRef({})

  if (!r) return <Shell title="Not found" sub="" cr={['404']}><div className="card text-center p-12"><div className="ic-xl"><I name="compass" size={40} /></div><h2 className="font-bold text-lg mt-2">404 — Page not found</h2><button className="btn mt-4" onClick={() => nav('/app/dash')}>Back to dashboard</button></div></Shell>
  if (U.role == 'student' && r.email != U.email) { upd(ndb => ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Access denied', res: 'request ' + id, ok: 0 })); return <Denied /> }

  const a = db.auths.filter(x => x.rid == id).sort((x, y) => y.ver - x.ver)[0]
  const isStu = U.role == 'student'

  const issue = (ndb, rr) => {
    if (!rr.grant) return null
    const n = ndb.auths.length + 1, g = rr.grant
    const aa = { id: 'AUT-2026-' + pad(n, 4), rid: rr.id, token: [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), svc: g.svc, from: g.from, to: g.to, issued: TD(), st: 'active', ver: 1, note: '', hist: [{ d: TD(), who: U.name, t: 'Authorization issued (v1)' }] }
    ndb.auths.push(aa)
    ndb.notifs.unshift({ id: Date.now() + Math.random(), to: rr.email, cat: 'Authorization', t: 'Authorization ' + aa.id + ' is available for download.', rid: rr.id, d: TD(), read: 0 })
    ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Authorization issued', res: aa.id, ok: 1 })
    return aa
  }

  const act = (to, label) => {
    const ro = U.role; const tr = T(db, r, ro)
    if (!tr.some(t => t[0] == to)) return toast('Action not permitted for your role', 1)
    const c = cm.trim(), v = vis
    if ((to == 'REJ' || to == 'CMP' || (to == 'REV' && ro != 'agent')) && !c) return toast('A reason is mandatory for this action (RG-07)', 1)
    if (r.status == 'REV' && to == 'V212' && !r.docs.every(x => x.st == 'ok')) return toast('All documents must be marked compliant first', 1)
    let grant = null
    if (r.status == 'V212' && to == 'SG') {
      const g = { svc: gRef.current.gs || r.svc, from: gRef.current.gf || r.from, to: gRef.current.gt || r.to }
      const n = (new Date(g.to) - new Date(g.from)) / 864e5
      if (!g.from || !g.to || n < 0) return toast('Set a valid granted period', 1)
      if (n > db.cfg.max) return toast('Duration exceeds the maximum of ' + db.cfg.max + ' days', 1)
      grant = g
    }
    if (to == 'ISS' && !r.grant && !grant) return toast('Cannot issue: no granted services/period recorded', 1)
    let issuedId = null
    upd(ndb => {
      const rr = ndb.reqs.find(x => x.id == id)
      if (grant) rr.grant = grant
      const from = rr.status; rr.status = to; rr.upd = TD(); if (to == 'ISS' || to == 'REJ') rr.closed = TD()
      rr.hist.push({ d: TD(), who: U.name, role: RO[ro], from, to, t: label + (c ? ' — ' + c : ''), vis: to == 'REJ' || to == 'CMP' || v || to == 'ISS' ? 1 : 0 })
      if (c) rr.notes.push({ d: TD(), who: U.name, t: c, vis: to == 'REJ' || to == 'CMP' || v ? 1 : 0 })
      ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: label, res: id, ok: 1 })
      ndb.notifs.unshift({ id: Date.now() + Math.random(), to: rr.email, cat: to == 'CMP' ? 'Complement' : 'Status', t: 'Request ' + id + ': ' + ST[to][0] + (to == 'CMP' ? ' — see requested items' : ''), rid: id, d: TD(), read: 0 })
      const nx = { REV: 'agent', V212: 'director', SG: 'sg', VP: 'vp' }[to]; if (nx) ndb.notifs.unshift({ id: Date.now() + Math.random() + 1, to: 'role:' + nx, cat: 'Workflow', t: 'Request ' + id + ' awaits your action.', rid: id, d: TD(), read: 0 })
      if (to == 'ISS') { const aa = issue(ndb, rr); issuedId = aa?.id }
    })
    if (to == 'ISS' && issuedId) { setModal({ content: <div className="text-center"><div className="pop ic-xl"><I name="checkCircle" size={40} /></div><h2 className="text-xl font-bold mt-2">Authorization issued</h2><p className="text-sm text-slate-500 mt-1">{issuedId} generated with a unique QR verification token. The student has been notified.</p><div className="flex gap-2 justify-center mt-4 flex-wrap"><button className="btn" onClick={() => { setModal(null); nav('/app/auth/' + issuedId) }}>View authorization</button><button className="btn2" onClick={() => generatePDF(dbRef.current, issuedId, toast)}>Download PDF</button></div></div> }) }
    else { toast(label); setCm(''); setVis(false) }
  }

  const docAct = (i, s) => {
    const o = obsRefs.current[i]?.value?.trim() || ''
    upd(ndb => { const rr = ndb.reqs.find(x => x.id == id); rr.docs[i].st = s; rr.docs[i].obs = o; ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Document ' + rr.docs[i].kind + ' to ' + s, res: id + ' (consulted)', ok: 1 }) })
    toast('Document marked ' + s)
  }
  const prev = async (i) => {
    const x = r.docs[i]; upd(ndb => ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Document consulted', res: id, ok: 1 }))
    const d = x.fid ? await FDB.get(x.fid) : ''
    if (!d) return setModal({ cls: 'doc-modal', content: <div><h3 className="font-bold">{x.n}</h3><p className="text-xs text-slate-500 mb-3">{x.kind} · {x.size}</p><div className="doc-view doc-empty"><I name="fileText" size={40} /><br /><b>Original file not available in this browser.</b><br /><span className="text-xs">Earlier uploads were not stored locally. Please upload the document again.</span></div><div className="flex justify-between mt-4 gap-2"><button className="btn2" onClick={() => setModal(null)}>Close</button></div></div> })
    const view = d.startsWith('data:image/') ? <img className="doc-frame" src={d} alt={x.n} /> : d.startsWith('data:application/pdf') ? <iframe className="doc-frame" src={d} title={x.n}></iframe> : <div className="doc-view doc-empty"><I name="fileText" size={40} /><br />Preview is not available for this file type.</div>
    setModal({ cls: 'doc-modal', content: <div><h3 className="font-bold break-all">{x.n}</h3><p className="text-xs text-slate-500 mb-3">{x.kind} · {x.size} · uploaded {fd(r.created)}</p><div className="doc-view">{view}</div><div className="flex justify-between mt-4 gap-2"><button className="btn2" onClick={() => setModal(null)}>Close</button><button className="btn" onClick={() => dl(i)}><I name="download" size={15} /> Download</button></div></div> })
  }
  const dl = async (i) => { const x = r.docs[i], d = x.fid ? await FDB.get(x.fid) : ''; if (!d) return toast('Original file is not available — upload it again', 1); const l = document.createElement('a'); l.href = d; l.download = x.n; document.body.append(l); l.click(); l.remove(); upd(ndb => ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Document downloaded', res: id, ok: 1 })); toast('Download started') }
  const note = () => { const t = nt.trim(), v = nv; if (!t) return toast('Write a note first', 1); upd(ndb => { const rr = ndb.reqs.find(x => x.id == id); rr.notes.push({ d: TD(), who: U.name, t, vis: v ? 1 : 0 }); if (v) ndb.notifs.unshift({ id: Date.now() + Math.random(), to: rr.email, cat: 'Status', t: 'New comment on ' + id, rid: id, d: TD(), read: 0 }); ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: v ? 'Student-visible comment' : 'Internal note', res: id, ok: 1 }) }); setNt(''); setNv(false); toast('Note added') }
  const comp = async () => { const f = cf; if (!f) return toast('Choose a file', 1); const ext = f.name.split('.').pop().toLowerCase(); if (!db.cfg.fmt.includes(ext)) return toast('Format not allowed (' + db.cfg.fmt.join(', ') + ')', 1); if (f.size > db.cfg.mb * 1048576) return toast('File exceeds ' + db.cfg.mb + ' MB', 1); const fid = 'f' + [...crypto.getRandomValues(new Uint8Array(14))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); let data; try { data = await readFile(f); await FDB.put(fid, data) } catch (e) { return toast('This file could not be stored', 1) } upd(ndb => { const rr = ndb.reqs.find(x => x.id == id); rr.docs.push({ n: f.name, kind: 'Complement', size: (f.size / 1024).toFixed(0) + ' KB', fid, st: 'pending', obs: '' }); rr.docs.forEach(d => { if (d.st == 'incomplete') d.st = 'pending' }); rr.status = 'REV'; rr.upd = TD(); rr.hist.push({ d: TD(), who: U.name, role: 'Student', from: 'CMP', to: 'REV', t: 'Complement submitted: ' + f.name, vis: 1 }); ndb.notifs.unshift({ id: Date.now() + Math.random(), to: 'role:agent', cat: 'Workflow', t: 'Complement received on ' + id, rid: id, d: TD(), read: 0 }); ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Complement submitted', res: id, ok: 1 }) }); toast('Complement submitted') }

  const tl = () => { const ch = ['SUB', 'REV', 'V212', 'SG', ...(db.cfg.vp ? ['VP'] : []), 'ISS']; const cur = r.status == 'CMP' ? 'REV' : r.status == 'REJ' ? null : r.status; const ci = ch.indexOf(cur); return <><div className="flex gap-1 sm:gap-2 overflow-x-auto pb-2 -mx-1 px-1">{ch.map((c, i) => <div key={c} className="flex-1 min-w-[72px] sm:min-w-[88px] text-center"><div className={`stp mx-auto ${i < ci || (cur == 'ISS') ? 'dn' : i == ci ? 'on' : ''}`} style={{ width: 28, height: 28, fontSize: '.72rem' }}>{i < ci || cur == 'ISS' ? <I name="check" size={13} /> : i + 1}</div><div className={`text-[10px] sm:text-[11px] mt-1 leading-tight ${i == ci ? 'font-semibold text-slate-700' : 'text-slate-500'}`}>{ST[c][0]}</div></div>)}</div>{r.status == 'REJ' ? <div className="mt-2"><SBadge s="REJ" /></div> : r.status == 'CMP' ? <div className="mt-2"><SBadge s="CMP" /></div> : ''}</> }
  const info = () => { const x = (l, v) => <div><div className="lbl">{l}</div><div className="text-sm">{v || '—'}</div></div>; return <div className="card p-5"><h3 className="font-bold mb-3">Request information</h3><div className="grid sm:grid-cols-3 gap-3">{x('Name', r.fn + ' ' + r.ln)}{x('Date of birth', fd(r.dob))}{x('CIN / Passport', U.role == 'student' || U.role == 'agent' || U.role == 'director' ? r.cin : '••••••')}{x('Phone', r.tel)}{x('Email', r.email)}{x('Country', r.country)}{x('University', r.uni)}{x('Faculty', r.fac)}{x('Student n°', r.sn)}{x('Field', r.field)}{x('Level', r.level)}{x('Academic year', r.year)}{x('Services requested', SV[r.svc])}{x('Requested period', fd(r.from) + ' to ' + fd(r.to))}{x('Lab / supervisor', r.lab)}</div><div className="mt-3 text-sm"><div className="lbl">Reason</div>{r.reason}<div className="lbl mt-2">Project</div>{r.project}</div>{r.of ? <div className="mt-3 text-xs"><Badge c="violet">{r.kind}</Badge> linked to {r.of}</div> : ''}</div> }
  const hist = (stOnly) => <div className="card p-5"><h3 className="font-bold mb-3">Workflow history</h3>{r.hist.filter(h => !stOnly || h.vis).slice().reverse().map((h, i) => <div key={i} className="flex gap-3 pb-3 text-sm"><div className="w-2 h-2 rounded-full bg-[#AF3485] mt-1.5 shrink-0"></div><div><div><b>{h.t}</b></div><div className="text-xs text-slate-500">{fd(h.d)} · {h.who}{h.role ? ' (' + h.role + ')' : ''}{h.from && h.from != h.to && !stOnly ? ' · ' + ST[h.from][0] + ' to ' + ST[h.to][0] : ''}</div></div></div>)}</div>

  if (isStu) return <Shell title={'Request ' + r.id} sub="Track the progress of your request" cr={[['requests', 'My requests'], r.id]}>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-4">
        <div className="card p-5"><div className="flex justify-between flex-wrap gap-2 mb-4"><div><div className="text-xs text-slate-500">Reference</div><div className="font-bold text-lg">{r.id}</div></div><SBadge s={r.status} /></div>{tl()}</div>
        {info()}
        <div className="card p-5"><h3 className="font-bold mb-3">Documents</h3>{r.docs.map((d, i) => <div key={i} className="flex justify-between items-start sm:items-center flex-wrap text-sm py-2 border-t gap-2"><span className="min-w-0 break-words"><I name="fileText" size={15} /> {d.n} <span className="text-slate-400 block sm:inline">· {d.kind} · {d.size}</span></span><span className="shrink-0"><Badge c={d.st == 'ok' ? 'green' : d.st == 'pending' ? 'slate' : 'amber'}>{d.st == 'ok' ? 'Compliant' : d.st == 'pending' ? 'Pending' : 'To fix'}</Badge></span></div>)}</div>
        {hist(true)}
      </div>
      <div className="space-y-4">
        {r.status == 'CMP' ? <div className="card p-5 border-amber-300"><h3 className="font-bold mb-1">Complement requested</h3><p className="text-sm text-slate-600 mb-3">{r.notes.filter(n => n.vis).slice(-1)[0]?.t || ''}</p><input type="file" className="in mb-2" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setCf(e.target.files[0])} /><button className="btn w-full justify-center" onClick={comp}>Submit complement</button></div> : ''}
        {a ? <div className="card p-5 text-center"><h3 className="font-bold mb-2">Authorization</h3><img className="mx-auto" src={qrU(vurl(a), 4)} width="120" /><div className="text-sm mt-2">{a.id} <ABadge a={a} /></div><div className="flex gap-2 justify-center mt-3 flex-wrap"><button className="btn" onClick={() => generatePDF(db, a.id, toast)}>Download PDF</button><button className="btn2" onClick={() => nav('/app/auth/' + a.id)}>Details</button></div></div> : ''}
        <div className="card p-5"><h3 className="font-bold mb-2">Comments</h3>{r.notes.filter(n => n.vis).length ? r.notes.filter(n => n.vis).map((n, i) => <div key={i} className="text-sm border-t py-2">{n.t}<div className="text-xs text-slate-400">{fd(n.d)} · {n.who}</div></div>) : <p className="text-sm text-slate-500">No comments yet.</p>}</div>
      </div>
    </div>
  </Shell>

  // Staff view
  const tr = T(db, r, U.role), g = r.grant || { svc: r.svc, from: r.from, to: r.to }, d = r.status == 'V212' && U.role == 'director'
  return <Shell title={'Review ' + r.id} sub={r.fn + ' ' + r.ln + ' · ' + r.uni} cr={[['requests', 'Requests'], r.id]}>
    <div className="grid xl:grid-cols-3 gap-4">
      <div className="xl:col-span-2 space-y-4">
        {info()}
        <div className="card p-5"><h3 className="font-bold mb-3">Documents review</h3>{r.docs.map((x, i) => <div key={i} className="border-t py-3"><div className="flex justify-between flex-wrap gap-2 text-sm"><span><I name="fileText" size={15} /> <b>{x.n}</b> · {x.kind} · {x.size} · uploaded {fd(r.created)}</span><Badge c={x.st == 'ok' ? 'green' : x.st == 'pending' ? 'slate' : 'amber'}>{{ ok: 'Compliant', pending: 'Pending', incomplete: 'Incomplete', unreadable: 'Unreadable', noncompliant: 'Non-compliant' }[x.st]}</Badge></div><div className="flex gap-2 mt-2 flex-wrap"><button className="btn2" onClick={() => prev(i)}>Preview</button><button className="btn2" onClick={() => dl(i)}>Download</button></div>{U.role == 'agent' ? <><input ref={el => obsRefs.current[i] = el} className="in mt-2" placeholder="Observations" defaultValue={x.obs} /><div className="flex gap-1 mt-2 flex-wrap">{[['ok', 'Compliant'], ['incomplete', 'Incomplete'], ['unreadable', 'Unreadable'], ['noncompliant', 'Non-compliant']].map(s => <button key={s[0]} className="btn2" style={{ padding: '.25rem .6rem', minHeight: 30 }} onClick={() => docAct(i, s[0])}>{s[1]}</button>)}</div></> : x.obs ? <div className="text-xs text-slate-500 mt-1">Obs: {x.obs}</div> : ''}</div>)}</div>
        {hist(false)}
        <div className="card p-5"><h3 className="font-bold mb-3">Administrative notes</h3>{r.notes.map((n, i) => <div key={i} className="text-sm border-t py-2">{n.vis ? <Badge c="cyan">Visible to student</Badge> : <Badge c="slate">Internal</Badge>} {n.t}<div className="text-xs text-slate-400">{fd(n.d)} · {n.who}</div></div>)}{['agent', 'director', 'sg', 'vp'].includes(U.role) ? <><textarea className="in mt-3" rows={2} placeholder="Add a note" value={nt} onChange={e => setNt(e.target.value)}></textarea><label className="text-xs flex gap-2 mt-2"><input type="checkbox" checked={nv} onChange={e => setNv(e.target.checked)} /> Visible to the student</label><button className="btn2 mt-2" onClick={note}>Add note</button></> : ''}</div>
      </div>
      <div className="space-y-4">
        <div className="card p-5"><div className="lbl">Current status</div><SBadge s={r.status} /><div className="lbl mt-4">Assigned agent</div>{U.role == 'director' ? <select className="in" value={r.owner} onChange={e => { const v = e.target.value; upd(ndb => { const rr = ndb.reqs.find(x => x.id == id); rr.owner = v; rr.hist.push({ d: TD(), who: U.name, role: RO[U.role], from: rr.status, to: rr.status, t: 'Assigned to ' + v, vis: 0 }); ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Assigned to ' + v, res: id, ok: 1 }) }); toast('Assigned to ' + v) }}><option value="">Unassigned</option>{db.users.filter(u => u.role == 'agent').map(u => <option key={u.id} value={u.name}>{u.name}</option>)}</select> : <div className="text-sm">{r.owner || 'Unassigned'}</div>}<div className="lbl mt-4">Requested period</div><div className="text-sm">{fd(r.from)} to {fd(r.to)}</div><div className="lbl mt-3">Approved period</div><div className="text-sm">{r.grant ? SV[r.grant.svc] + ' · ' + fd(r.grant.from) + ' to ' + fd(r.grant.to) : 'Not yet decided'}</div></div>
        <div className="card p-5"><h3 className="font-bold mb-3">Decision panel</h3>{tr.length ? <>{d ? <div className="space-y-2 mb-3"><label className="lbl">Granted services</label><select className="in" defaultValue={g.svc} onChange={e => gRef.current.gs = e.target.value}>{Object.entries(SV).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><div className="grid grid-cols-2 gap-2"><div><label className="lbl">From</label><input type="date" className="in" defaultValue={g.from} onChange={e => gRef.current.gf = e.target.value} /></div><div><label className="lbl">To (max {db.cfg.max} d)</label><input type="date" className="in" defaultValue={g.to} onChange={e => gRef.current.gt = e.target.value} /></div></div></div> : ''}<label className="lbl">Comment / reason</label><textarea className="in" rows={3} value={cm} onChange={e => setCm(e.target.value)}></textarea><label className="text-xs flex gap-2 mt-2"><input type="checkbox" checked={vis} onChange={e => setVis(e.target.checked)} /> Visible to the student</label><div className="space-y-2 mt-3">{tr.map(t => <button key={t[0]} className={(t[0] == 'REJ' ? 'btn3' : t[0] == 'CMP' || (t[0] == 'REV' && U.role != 'agent') ? 'btn2' : 'btn') + ' w-full justify-center'} onClick={() => act(t[0], t[1])}>{t[1]}</button>)}</div></> : <p className="text-sm text-slate-500">{r.status == 'ISS' ? 'Decision complete — authorization issued.' : r.status == 'REJ' ? 'Request closed (rejected).' : <>No action available for your role at the stage <b>{ST[r.status][0]}</b>.</>}</p>}{a ? <button className="btn2 w-full justify-center mt-3" onClick={() => nav('/app/auth/' + a.id)}>Open authorization {a.id}</button> : ''}</div>
      </div>
    </div>
  </Shell>
}
