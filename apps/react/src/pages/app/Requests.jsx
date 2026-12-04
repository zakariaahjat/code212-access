import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { ST, STU_STATE, stuState, SV, fd, my_, RO } from '../../lib/core.js'
import { SBadge, StuBadge, Badge } from '../../components/ui.jsx'

export default function Requests() {
  const { db, U, F, setF, toast, upd } = useApp()
  const nav = useNavigate()
  const stu = U.role == 'student'
  const setf = (k, v) => setF(f => ({ ...f, [k]: v, pg: 1 }))
  const resetF = () => setF({ q: '', st: '', uni: '', svc: '', own: '', sort: 'created', dir: -1, pg: 1, sel: [], spec: '' })
  const sort = k => setF(f => ({ ...f, sort: k, dir: f.sort == k ? -f.dir : 1 }))
  const rows = useMemo(() => {
    let l = stu ? my_(db, U) : db.reqs.slice()
    const q = F.q.toLowerCase()
    l = l.filter(r => (!q || (r.id + r.fn + r.ln + r.email + r.cin).toLowerCase().includes(q)) && (!F.st || F.st.split(',').includes(stu ? stuState(r) : r.status)) && (!F.uni || r.uni == F.uni) && (!F.svc || r.svc == F.svc) && (!F.own || r.owner == F.own || (F.own == '-' && !r.owner)) && (F.spec != 'over' || (r.created < new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10) && !['ISS', 'REJ'].includes(r.status))))
    return l.sort((a, b) => { const k = F.sort, x = k == 'name' ? a.ln : k == 'status' ? (stu ? stuState(a) : ST[a.status][0]) : a[k], y = k == 'name' ? b.ln : k == 'status' ? (stu ? stuState(b) : ST[b.status][0]) : b[k]; return (x > y ? 1 : x < y ? -1 : 0) * F.dir })
  }, [db, U, F, stu])
  const per = 8, pages = Math.max(1, Math.ceil(rows.length / per)), pg = Math.min(F.pg, pages), l = rows.slice((pg - 1) * per, pg * per)

  const csv = (list) => {
    if (!['director', 'admin'].includes(U.role)) { upd(ndb => ndb.audit.unshift({ d: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Export denied', res: 'requests', ok: 0 })); return toast('Export reserved to Director / Super-admin (REC-14)', 1) }
    const h = ['Reference', 'Student', 'University', 'Service', 'Submitted', 'Period', 'Status', 'Agent'], b = [h].concat(list.map(r => [r.id, r.fn + ' ' + r.ln, r.uni, SV[r.svc], r.created, r.from + ' to ' + r.to, ST[r.status][0], r.owner]))
    const u = URL.createObjectURL(new Blob([b.map(x => x.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' })), a = document.createElement('a'); a.href = u; a.download = 'code212-requests.csv'; a.click()
    upd(ndb => ndb.audit.unshift({ d: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'CSV export', res: 'requests', ok: 1 })); toast('CSV exported (no identity data)')
  }
  const sel = (id, c) => setF(f => ({ ...f, sel: c ? f.sel.concat(id) : f.sel.filter(x => x != id) }))
  const bulk = v => { if (!v) return; upd(ndb => { F.sel.forEach(id => { const r = ndb.reqs.find(x => x.id == id); if (!r) return; r.owner = v; r.hist.push({ d: new Date().toISOString().slice(0, 10), who: U.name, role: RO[U.role], from: r.status, to: r.status, t: 'Bulk assigned to ' + v, vis: 0 }) }); ndb.audit.unshift({ d: new Date().toISOString().slice(0, 10) + ' ' + new Date().toTimeString().slice(0, 5), u: U.name, a: 'Bulk assign ×' + F.sel.length, res: v, ok: 1 }) }); toast(F.sel.length + ' requests assigned'); setF(f => ({ ...f, sel: [] })) }

  const Sel = ({ k, o, ph }) => <select className="in" style={{ width: 'auto', minWidth: 130 }} value={F[k]} onChange={e => setf(k, e.target.value)}><option value="">{ph}</option>{o.map(x => <option key={x[0]} value={x[0]}>{x[1]}</option>)}</select>
  const flt = <div className="flex gap-2 flex-wrap mb-4 items-center"><input className="in" style={{ maxWidth: 240 }} placeholder={`Search ref, name, email${stu ? '' : ', CIN'}`} value={F.q} onChange={e => setf('q', e.target.value)} /><Sel k="st" o={(stu ? Object.entries(STU_STATE) : Object.entries(ST)).map(([k, v]) => [k, v[0]])} ph="All statuses" />{!stu && <Sel k="uni" o={db.ref.unis.map(u => [u, u])} ph="All universities" />}<Sel k="svc" o={Object.entries(SV)} ph="All services" />{!stu && <Sel k="own" o={[['-', 'Unassigned']].concat(db.users.filter(u => u.role == 'agent').map(u => [u.name, u.name]))} ph="All agents" />}<button className="btn2" onClick={resetF}>Reset</button>{!stu && <button className="btn2" onClick={() => csv(rows)}><I name="download" size={14} /> CSV</button>}{F.spec ? <Badge c="red">Overdue filter</Badge> : ''}</div>
  const empty = <div className="text-center py-14 text-slate-500"><div className="empty-ic"><I name="archive" size={36} /></div><b>No requests match your filters</b><div className="text-sm mt-1">Try resetting the filters.</div></div>
  const pgn = <div className="flex justify-between items-center p-3 text-sm text-slate-500 border-t flex-wrap gap-2"><span>{rows.length} requests</span><div className="flex gap-1">{Array.from({ length: pages }, (_, i) => <button key={i} className={i + 1 == pg ? 'btn' : 'btn2'} style={{ padding: '.2rem .65rem', minHeight: 30 }} onClick={() => setF(f => ({ ...f, pg: i + 1 }))}>{i + 1}</button>)}</div></div>

  if (stu) return <Shell title="My requests" sub="All your access requests and their status" cr={['My requests']}>{flt}<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{l.map(r => <div key={r.id} className="card p-4 kpi" onClick={() => nav('/app/request/' + r.id)}><div className="flex justify-between"><b>{r.id}</b><StuBadge r={r} /></div><div className="text-sm mt-2">{SV[r.svc]}</div><div className="text-xs text-slate-500">Period {fd(r.from)} to {fd(r.to)}</div><div className="text-xs text-slate-500 mt-1">Submitted {fd(r.created)} · updated {fd(r.upd)}</div></div>) || empty}</div>{pgn}</Shell>

  const th = (k, t) => <th onClick={() => sort(k)} style={{ cursor: 'pointer' }}>{t}{F.sort == k ? (F.dir > 0 ? <I name="arrowUp" size={12} /> : <I name="arrowDown" size={12} />) : ''}</th>
  const bulkBar = F.sel.length ? <div className="card p-3 mb-3 flex gap-2 items-center flex-wrap text-sm"><b>{F.sel.length} selected</b>{U.role == 'director' ? <select className="in" style={{ width: 'auto' }} onChange={e => bulk(e.target.value)}><option value="">Bulk assign to…</option>{db.users.filter(u => u.role == 'agent').map(u => <option key={u.id}>{u.name}</option>)}</select> : ''}<button className="btn2" onClick={() => csv(db.reqs.filter(r => F.sel.includes(r.id)))}>Export selected</button></div> : ''
  return <Shell title="Requests" sub="Search, filter and process access requests" cr={['Requests']}>
    {flt}{bulkBar}
    <div className="card"><div className="ov"><table><thead><tr><th></th>{th('id', 'Reference')}{th('name', 'Student')}<th>Email</th>{th('uni', 'University')}<th>Service</th>{th('created', 'Submitted')}<th>Period</th>{th('status', 'Status')}{th('owner', 'Agent')}<th></th></tr></thead><tbody>{l.map(r => { const ov = r.created < new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10) && !['ISS', 'REJ'].includes(r.status); const mk = r.status == 'SUB' ? '#22b8cf' : r.status == 'CMP' ? '#E7A33E' : ov ? '#D94A55' : ['V212', 'SG', 'VP'].includes(r.status) ? '#C8479C' : 'transparent'; return <tr key={r.id} className="rw"><td style={{ borderLeft: `4px solid ${mk}` }}><input type="checkbox" checked={F.sel.includes(r.id)} onChange={e => sel(r.id, e.target.checked)} /></td><td><b>{r.id}</b> {r.status == 'SUB' ? <Badge c="cyan">New</Badge> : ''}{ov ? <Badge c="red">Overdue</Badge> : ''}</td><td>{r.fn} {r.ln}</td><td className="text-xs">{r.email}</td><td>{r.uni}</td><td>{SV[r.svc]}</td><td>{fd(r.created)}</td><td className="text-xs">{fd(r.from)} to {fd(r.to)}</td><td><SBadge s={r.status} /></td><td>{r.owner || '—'}</td><td><button className="btn2" style={{ padding: '.2rem .6rem', minHeight: 30 }} onClick={() => nav('/app/request/' + r.id)}>Open</button></td></tr> })}</tbody></table>{!l.length && empty}</div>{pgn}</div>
    <div className="text-xs text-slate-500 mt-2">Left marker: cyan = new · amber = incomplete · red = overdue (&gt;14 d) · blue = awaiting validation</div>
  </Shell>
}
