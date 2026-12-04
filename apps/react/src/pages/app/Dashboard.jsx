import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { LG } from '../../logos.js'
import { useApp } from '../../lib/store.jsx'
import { ST, SV, RO, fd, my_, myN_, stA, T, D, stuState } from '../../lib/core.js'
import { SBadge, StuBadge } from '../../components/ui.jsx'
import { tr, useI18n } from '../../lib/i18n.jsx'
import { StudentPanel, StaffPanel } from '../../lib/features.jsx'

export default function Dashboard() {
  const { db, U, setAF, setF } = useApp()
  const { lang } = useI18n()
  const nav = useNavigate()
  const stu = U.role == 'student'
  const chartsRef = useRef([])

  useEffect(() => {
    if (stu || !window.Chart) return
    chartsRef.current.forEach(c => c.destroy()); chartsRef.current = []
    const Chart = window.Chart; Chart.defaults.font.family = 'Inter'; Chart.defaults.animation.duration = 1100
    setTimeout(() => document.querySelectorAll('.chw').forEach(e => e.classList.remove('skel')), 500)
    const q = db.reqs, M = [...Array(6)].map((_, i) => { const d = new Date(); d.setMonth(d.getMonth() - 5 + i); return d.toISOString().slice(0, 7) })
    const o = (id, cfg) => { const el = document.getElementById(id); if (!el) return; chartsRef.current.push(new Chart(el, Object.assign({ options: { maintainAspectRatio: false, plugins: { legend: { display: cfg.type == 'doughnut', position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } } }, cfg))) }
    o('c1', { type: 'line', data: { labels: M, datasets: [{ data: M.map(m => q.filter(r => r.created.startsWith(m)).length), borderColor: '#AF3485', backgroundColor: '#AF34851a', fill: true, tension: .35 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } })
    const ks = Object.keys(ST).filter(k => q.some(r => r.status == k))
    o('c2', { type: 'doughnut', data: { labels: ks.map(k => tr(ST[k][0])), datasets: [{ data: ks.map(k => q.filter(r => r.status == k).length), backgroundColor: ['#22b8cf', '#7c5cdb', '#E7A33E', '#C8479C', '#AF3485', '#7E2266', '#15966A', '#D94A55', '#94a3b8'] }] }, options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } }, onClick: (e, el) => { if (el[0]) { setF(f => ({ ...f, st: ks[el[0].index], pg: 1 })); nav('/app/requests') } } } })
    const u = {}; q.forEach(r => u[r.uni] = (u[r.uni] || 0) + 1); const ue = Object.entries(u).sort((a, b) => b[1] - a[1]).slice(0, 6)
    o('c3', { type: 'bar', data: { labels: ue.map(x => x[0].replace('Université', 'Univ.')), datasets: [{ data: ue.map(x => x[1]), backgroundColor: '#C8479C', borderRadius: 6 }] }, options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { precision: 0 } } } } })
    o('c4', { type: 'bar', data: { labels: Object.keys(SV).map(k => tr(SV[k])), datasets: [{ data: Object.keys(SV).map(k => q.filter(r => r.svc == k).length), backgroundColor: ['#AF3485', '#15966A', '#E7A33E'], borderRadius: 6 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { ticks: { precision: 0 } } } } })
    return () => chartsRef.current.forEach(c => c.destroy())
  }, [stu, db, nav, setF, lang])

  if (stu) {
    const m = my_(db, U), n = s => m.filter(r => s.includes(r.status)).length, ns = k => m.filter(r => stuState(r) == k).length, as = db.auths.filter(a => m.some(r => r.id == a.rid) && stA(a) == 'active').length
    return <Shell title="Dashboard" sub="Your access requests at a glance" cr={['Dashboard']}>
      <div className="dash-welcome mb-4"><div className="dw-left"><span className="dw-logo"><img src={LG.uca} alt="UCA" /></span><span className="dw-text"><b>Welcome, {U.name.split(' ')[0]}</b><span className="dw-sub">{U.email} · {m[0]?.uni || 'Université Cadi Ayyad'}</span></span></div><button className="btn dw-btn" onClick={() => nav('/app/new')}><I name="plus" size={16} /> New access request</button></div>
      <StudentPanel db={db} U={U} nav={nav} />
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">{[['Total', m.length], ['Not working on it', ns('wait')], ['In progress', ns('work')], ['Completed', ns('done')], ['Active authorizations', as]].map(k => <div className="card p-4" key={k[0]}><div className="text-2xl font-bold cnt" data-n={k[1]}>0</div><div className="text-xs text-slate-500">{k[0]}</div></div>)}</div>
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2 ov"><div className="p-4 font-bold">Request history</div><table><thead><tr><th>Ref</th><th>Service</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>{m.map(r => <tr key={r.id} className="rw"><td><b>{r.id}</b></td><td>{SV[r.svc]}</td><td><StuBadge r={r} /></td><td>{fd(r.upd)}</td><td><a className="cursor-pointer" style={{ color: '#AF3485' }} onClick={() => nav('/app/request/' + r.id)}>View</a></td></tr>)}</tbody></table></div>
        <div className="space-y-4">
          <div className="card p-4"><b>Recent notifications</b>{myN_(db, U).slice(0, 3).map(n => <div key={n.id} className="text-sm border-t mt-2 pt-2 cursor-pointer" onClick={() => nav(n.rid ? '/app/request/' + n.rid : '/app/notifs')}>{n.t}<div className="text-xs text-slate-400">{fd(n.d)}</div></div>)}</div>
          <div className="card p-4"><b>Recent activity</b>{m.slice().sort((a, b) => b.upd > a.upd ? 1 : -1).slice(0, 4).map(r => <div key={r.id} className="text-xs border-t mt-2 pt-2 flex justify-between gap-2"><span><b>{r.id}</b> <StuBadge r={r} /></span><span className="text-slate-400">{fd(r.upd)}</span></div>)}{!m.length && <p className="text-sm text-slate-500 mt-2">No activity yet.</p>}</div>
        </div>
      </div>
    </Shell>
  }

  const q = db.reqs, c = s => q.filter(r => s.includes(r.status)).length, act_ = q.filter(r => T(db, r, U.role).length)
  const av = db.auths.filter(a => stA(a) == 'active'), soon = av.filter(a => a.to <= D(30)), cl = q.filter(r => r.closed)
  const avg = cl.length ? (cl.reduce((s, r) => s + (new Date(r.closed) - new Date(r.created)) / 864e5, 0) / cl.length).toFixed(1) : 0
  const K_ = [['Total requests', q.length, {}], ['New', c(['SUB']), { st: 'SUB' }], ['Under review', c(['REV']), { st: 'REV' }], ['Pending validations', c(['V212', 'SG', 'VP']), { st: 'V212,SG,VP' }], ['Approved', c(['ISS']), { st: 'ISS' }], ['Rejected', c(['REJ']), { st: 'REJ' }], ['Active authorizations', av.length, 'a'], ['Expiring ≤30 days', soon.length, 's']]
  const over = q.filter(r => r.created < D(-14) && !['ISS', 'REJ'].includes(r.status))
  const kp = (k) => { if (k[2] == 'a') nav('/app/auths'); else if (k[2] == 's') { setAF('soon'); nav('/app/auths') } else { setF({ q: '', st: '', uni: '', svc: '', own: '', sort: 'created', dir: -1, pg: 1, sel: [], spec: '', ...k[2] }); nav('/app/requests') } }

  return <Shell title="Dashboard" sub={RO[U.role] + ' workspace'} cr={['Dashboard']}>
    <StaffPanel db={db} setF={setF} nav={nav} />
    <div className={`card p-4 mb-4 ${act_.length ? 'border-[#AF3485]' : ''}`}><div className="font-bold mb-2">{RO[U.role]} — {act_.length} request(s) awaiting your action</div>{act_.slice(0, 5).map(r => <div key={r.id} className="flex justify-between text-sm border-t py-2 gap-2"><span><b>{r.id}</b> · {r.fn} {r.ln} <SBadge s={r.status} /></span><button className="btn" onClick={() => nav('/app/request/' + r.id)}>Process</button></div>)}{!act_.length && <p className="text-sm text-slate-500">Nothing pending for your role.</p>}</div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">{K_.map(k => <div className="card kpi p-4" key={k[0]} onClick={() => kp(k)}><div className="text-2xl font-bold cnt" data-n={k[1]}>0</div><div className="text-xs text-slate-500">{k[0]}</div></div>)}</div>
    <div className="grid lg:grid-cols-3 gap-4 mb-4">
      <div className="card p-4 lg:col-span-2"><b className="text-sm">Requests over time</b><div className="chw skel" style={{ height: 230 }}><canvas id="c1"></canvas></div></div>
      <div className="card p-4"><b className="text-sm">By status <span className="text-slate-400 font-normal">(click)</span></b><div className="chw skel" style={{ height: 230 }}><canvas id="c2"></canvas></div></div>
      <div className="card p-4"><b className="text-sm">By university</b><div className="chw skel" style={{ height: 230 }}><canvas id="c3"></canvas></div></div>
      <div className="card p-4"><b className="text-sm">By service</b><div className="chw skel" style={{ height: 230 }}><canvas id="c4"></canvas></div></div>
      <div className="card p-4"><b className="text-sm">Decisions & processing time</b><div className="grid grid-cols-3 gap-2 mt-4 text-center"><div><div className="text-2xl font-bold text-[#15966A]">{c(['ISS'])}</div><div className="text-xs text-slate-500">Approved</div></div><div><div className="text-2xl font-bold text-[#D94A55]">{c(['REJ'])}</div><div className="text-xs text-slate-500">Rejected</div></div><div><div className="text-2xl font-bold">{avg} d</div><div className="text-xs text-slate-500">Avg processing</div></div></div><div className="text-sm mt-4">Approval rate: <b>{Math.round(c(['ISS']) / Math.max(1, c(['ISS', 'REJ'])) * 100)}%</b></div></div>
    </div>
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="card p-4"><b>Requiring attention</b>{over.slice(0, 5).map(r => <div key={r.id} className="text-sm border-t mt-2 pt-2 cursor-pointer" onClick={() => nav('/app/request/' + r.id)}><span className="bdg b-red">Overdue</span> {r.id} <SBadge s={r.status} /></div>)}{!over.length && <p className="text-sm text-slate-500 mt-2">None</p>}{over.length ? <button className="btn2 mt-3" onClick={() => { setF({ q: '', st: '', uni: '', svc: '', own: '', sort: 'created', dir: -1, pg: 1, sel: [], spec: 'over' }); nav('/app/requests') }}>See all overdue</button> : ''}</div>
      <div className="card p-4"><b>Expiration alerts</b>{soon.map(a => <div key={a.id} className="text-sm border-t mt-2 pt-2 cursor-pointer" onClick={() => nav('/app/auth/' + a.id)}>{a.id} · {(db.reqs.find(r => r.id == a.rid)?.fn || '') + ' ' + (db.reqs.find(r => r.id == a.rid)?.ln || '')} <span className="text-amber-600">{fd(a.to)}</span></div>)}{!soon.length && <p className="text-sm text-slate-500 mt-2">None in the next 30 days</p>}</div>
      <div className="card p-4"><b>Activity overview</b>{db.audit.slice(0, 5).map((a, i) => <div key={i} className="text-xs border-t mt-2 pt-2">{a.a}<div className="text-slate-400">{a.d} · {a.u}</div></div>)}</div>
    </div>
  </Shell>
}
