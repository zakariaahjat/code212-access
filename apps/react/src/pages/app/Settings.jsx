import React, { useState } from 'react'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { RO, SV, ST, TD } from '../../lib/core.js'
import { Badge, SBadge } from '../../components/ui.jsx'
import { LangSwitch, tr } from '../../lib/i18n.jsx'
import { useFeatures, csvAudit, exportData } from '../../lib/features.jsx'

export default function Settings() {
  const { db, U, upd, toast, resetDemo, ST_, setST_, AU, setAU, UF, setUF, setModal } = useApp()
  const feat = useFeatures()
  const c = db.cfg
  const t = [['gen', 'General'], ['wf', 'Workflow'], ['auth', 'Authorizations'], ['doc', 'Documents'], ['not', 'Notifications'], ['ref', 'Reference data'], ['usr', 'Users & roles'], ['aud', 'Audit logs']]
  const cfg = (k, v) => upd(ndb => { ndb.cfg[k] = v; ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Setting changed: ' + k + '=' + v, res: 'system_settings', ok: 1 }) }) || toast('Setting saved')
  const saveCfg = (k, v) => { upd(ndb => { ndb.cfg[k] = v; ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Setting changed: ' + k + '=' + v, res: 'system_settings', ok: 1 }) }); toast('Setting saved') }
  const tg = (k, l) => <label className="flex justify-between py-2 border-b text-sm">{l}<input type="checkbox" checked={!!c[k]} onChange={e => saveCfg(k, e.target.checked)} /></label>
  const num = (k, l) => <div><label className="lbl">{l}</label><input type="number" className="in" value={c[k]} onChange={e => saveCfg(k, +e.target.value)} /></div>

  let b = null
  if (ST_ == 'gen') b = <><div className="grid md:grid-cols-2 gap-4"><div><label className="lbl">Platform name</label><input className="in" value={c.name} onChange={e => saveCfg('name', e.target.value)} /></div><div><label className="lbl">Institution</label><input className="in" value="Université Cadi Ayyad — Marrakech" disabled /></div><div><label className="lbl">Language</label><LangSwitch className="w-full" /></div><div><label className="lbl">Public QR disclosure of beneficiary</label><select className="in" value={c.disc} onChange={e => saveCfg('disc', e.target.value)}><option value="initial">First name + initial</option><option value="full">Full name</option></select></div></div>
    <div className="theme-row"><div><b>{tr('Dark mode')}</b><div className="text-xs text-slate-500">{tr('Saved on this device.')}</div></div><button className={feat.theme === 'dark' ? 'btn' : 'btn2'} onClick={feat.toggleTheme}>{feat.theme === 'dark' ? tr('Dark') : tr('Light')}</button></div>
    <div className="theme-row"><div><b>{tr('Privacy mode')}</b><div className="text-xs text-slate-500">{tr('Blur emails, phones and identity numbers.')}</div></div><button className={feat.mask ? 'btn' : 'btn2'} onClick={feat.toggleMask}>{feat.mask ? tr('On') : tr('Off')}</button></div>
    <div className="theme-row"><div><b>{tr('My demo data')}</b><div className="text-xs text-slate-500">{tr('Download a JSON copy of your local data.')}</div></div><button className="btn2" onClick={() => exportData(db, U)}>{tr('Download')}</button></div>
    <button className="btn3 mt-6" onClick={resetDemo}>Reset demo data</button></>
  if (ST_ == 'wf') b = <><p className="text-sm text-slate-500 mb-3">Configurable circuit (spec §7). Changes are audited.</p>{['1. Dépôt — Student', '2. Instruction — Agent Code 212', '3. Visa Code 212 — Directeur', '4. Visa SG — Secrétaire général'].map(x => <div key={x} className="py-2 border-b text-sm">{x} <Badge c="slate">required</Badge></div>)}{tg('vp', '5. Visa Vice-présidence (enable / disable)')}<div className="py-2 text-sm">6. Délivrance — System</div></>
  if (ST_ == 'auth') b = <><div className="grid md:grid-cols-3 gap-4">{num('max', 'Maximum duration (days)')}{num('def', 'Default duration (days)')}<div><label className="lbl">Expiry reminders (days)</label><input className="in" value={c.rem} onChange={e => saveCfg('rem', e.target.value)} /></div></div><p className="text-xs text-slate-500 mt-3">Renewal and extension keep the link with the original request (RG-15).</p></>
  if (ST_ == 'doc') b = <><div className="grid md:grid-cols-2 gap-4"><div><label className="lbl">Allowed formats</label><div className="flex gap-3 text-sm">{['pdf', 'jpg', 'jpeg', 'png'].map(f => <label key={f}><input type="checkbox" checked={c.fmt.includes(f)} onChange={e => saveCfg('fmt', e.target.checked ? c.fmt.concat(f) : c.fmt.filter(x => x != f))} /> {f.toUpperCase()}</label>)}</div></div>{num('mb', 'Max upload size (MB)')}</div><p className="text-sm mt-4">Required: CIN or passport · Valid student card</p></>
  if (ST_ == 'not') b = <>{tg('mail', 'Email notifications (simulated)')}{tg('inapp', 'Internal notifications')}<p className="text-xs text-slate-500 mt-3">Reminders at {c.rem} days before expiry. Emails never contain identity scans.</p></>
  if (ST_ == 'ref') b = <><div className="grid md:grid-cols-2 gap-4">{Object.entries({ unis: 'Universities', countries: 'Countries', levels: 'Academic levels', reasons: 'Rejection reasons' }).map(([k, l]) => <RefBlock key={k} k={k} l={l} db={db} upd={upd} />)}</div><div className="mt-3 text-sm">Services: {Object.values(SV).map(s => <Badge key={s} c="indigo">{s}</Badge>)} </div></>
  if (ST_ == 'usr') b = <UsersTab db={db} upd={upd} UF={UF} setUF={setUF} />
  if (ST_ == 'aud') { const l = db.audit.filter(a => !AU || (a.a + a.u + a.res).toLowerCase().includes(AU.toLowerCase())).slice(0, 60); b = <><div className="flex gap-2 mb-3 flex-wrap items-center"><input className="in" style={{ maxWidth: 280 }} placeholder="Filter logs" value={AU} onChange={e => setAU(e.target.value)} /><button id="c212AuditCsv" className="btn2" onClick={() => csvAudit(db, U, AU)}><I name="download" size={14} /> {tr('Export visible audit rows to CSV')}</button></div><div className="ov"><table><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Resource</th><th>Result</th></tr></thead><tbody>{l.map((a, i) => <tr key={i} className="rw" onClick={() => setModal({ content: <div><h3 className="font-bold mb-2">Audit entry</h3><pre className="text-xs bg-slate-50 p-3 rounded-lg whitespace-pre-wrap">{JSON.stringify(a, null, 2)}</pre><div className="text-right mt-3"><button className="btn" onClick={() => setModal(null)}>Close</button></div></div> })}><td className="whitespace-nowrap">{a.d}</td><td>{a.u}</td><td>{a.a}</td><td>{a.res}</td><td>{a.ok ? <Badge c="green">Success</Badge> : <Badge c="red">Denied</Badge>}</td></tr>)}</tbody></table></div></> }

  return <Shell title="Settings & audit" sub="System configuration, reference data, users and logs" cr={['Settings']}>
    <div className="flex gap-2 flex-wrap mb-4">{t.map(x => <button key={x[0]} className={ST_ == x[0] ? 'btn' : 'btn2'} onClick={() => setST_(x[0])}>{x[1]}</button>)}</div>
    <div className="card p-5">{b}</div>
  </Shell>
}

function RefBlock({ k, l, db, upd }) {
  const [v, setV] = useState('')
  const add = () => { const val = v.trim(); if (!val) return; upd(ndb => { if (!ndb.ref[k].includes(val)) ndb.ref[k].push(val) }); setV('') }
  const del = i => upd(ndb => { ndb.ref[k].splice(i, 1) })
  return <div className="card p-4"><b className="text-sm">{l}</b><div className="max-h-40 overflow-auto my-2">{db.ref[k].map((x, i) => <div key={i} className="flex justify-between text-sm py-1">{x}<a className="text-red-600 cursor-pointer" onClick={() => del(i)}><I name="x" size={14} /></a></div>)}</div><div className="flex gap-2"><input className="in" placeholder="Add…" value={v} onChange={e => setV(e.target.value)} /><button className="btn" onClick={add}>Add</button></div></div>
}

function UsersTab({ db, upd, UF, setUF }) {
  const fl = UF.toLowerCase(), stu = db.users.filter(u => u.role == 'student' && (!fl || `${u.name} ${u.email}`.toLowerCase().includes(fl))), adm = db.users.filter(u => u.role != 'student')
  const urole = (id, v) => upd(ndb => { ndb.users.find(u => u.id == id).role = v; ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: 'Super-admin UCA', a: 'Role changed to ' + v, res: 'user:' + id, ok: 1 }) })
  const uon = id => upd(ndb => { const u = ndb.users.find(x => x.id == id); u.on = u.on ? 0 : 1; ndb.audit.unshift({ d: TD() + ' ' + new Date().toTimeString().slice(0, 5), u: 'Super-admin UCA', a: 'Account ' + (u.on ? 'enabled' : 'disabled'), res: 'user:' + id, ok: 1 }) })
  return <>
    <div className="grid md:grid-cols-3 gap-3 mb-4">{[['Total accounts', db.users.length], ['Students', db.users.filter(u => u.role == 'student').length], ['Staff / admins', adm.length]].map(k => <div key={k[0]} className="card p-4"><div className="text-2xl font-bold">{k[1]}</div><div className="text-xs text-slate-500">{k[0]}</div></div>)}</div>
    <h3 className="font-bold mb-2">Administrative accounts</h3>
    <div className="ov mb-6"><table><thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th></tr></thead><tbody>{adm.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td><select className="in" style={{ width: 'auto' }} value={u.role} onChange={e => urole(u.id, e.target.value)}>{Object.keys(RO).filter(r => r != 'student').map(r => <option key={r} value={r}>{RO[r]}</option>)}</select></td><td><button className={u.on ? 'btn2' : 'btn3'} onClick={() => uon(u.id)}>{u.on ? 'Active' : 'Disabled'}</button></td></tr>)}</tbody></table></div>
    <div className="flex justify-between items-center gap-2 mb-2 flex-wrap"><h3 className="font-bold">Student demo accounts ({stu.length})</h3><input className="in" style={{ maxWidth: 280 }} placeholder="Filter students..." value={UF} onChange={e => setUF(e.target.value)} /></div>
    <div className="ov"><table><thead><tr><th>Student</th><th>Email</th><th>Requests</th><th>Latest status</th><th>Status</th></tr></thead><tbody>{stu.map(u => { const rs = db.reqs.filter(r => r.email == u.email), last = rs.slice().sort((a, b) => b.created > a.created ? 1 : -1)[0]; return <tr key={u.id}><td>{u.name}</td><td className="text-xs">{u.email}</td><td>{rs.length}</td><td>{last ? <>{last.id} <SBadge s={last.status} /></> : <span className="text-slate-400">No request</span>}</td><td><button className={u.on ? 'btn2' : 'btn3'} onClick={() => uon(u.id)}>{u.on ? 'Active' : 'Disabled'}</button></td></tr> })}</tbody></table></div>
    <p className="text-xs text-slate-500 mt-3">Student accounts are demo identities. Super-admin can enable/disable them but cannot decide on requests or erase audit entries.</p>
  </>
}
