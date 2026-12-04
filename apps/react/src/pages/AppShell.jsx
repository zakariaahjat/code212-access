import React, { useState } from 'react'
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { I } from '../lib/icons.jsx'
import { LG } from '../logos.js'
import { NAV, RO, ST, SV, myN_ } from '../lib/core.js'
import { useApp } from '../lib/store.jsx'
import { StuBadge } from '../components/ui.jsx'
import { LangSwitch, tr } from '../lib/i18n.jsx'
import { useFeatures, applyScenario, SCENARIOS, Consent, Tour, usePrivacyMask } from '../lib/features.jsx'
import Dashboard from './app/Dashboard.jsx'
import Requests from './app/Requests.jsx'
import RequestDetail from './app/RequestDetail.jsx'
import NewRequest from './app/NewRequest.jsx'
import Auths from './app/Auths.jsx'
import AuthDetail from './app/AuthDetail.jsx'
import Notifs from './app/Notifs.jsx'
import Profile from './app/Profile.jsx'
import Settings from './app/Settings.jsx'
import Done from './app/Done.jsx'

export function Shell({ title, sub, cr = [], children }) {
  const { db, U, DD, setDD, SBc, setSBc, login, logout, go, save, toast } = useApp()
  const feat = useFeatures()
  const nav = useNavigate()
  const loc = useLocation()
  const [sq, setSq] = useState('')
  const [sres, setSres] = useState([])
  const [mobOpen, setMobOpen] = useState(false)
  usePrivacyMask(feat.mask, [loc.pathname, db])
  const navItems = NAV[U.role]
  const un = myN_(db, U).filter(n => !n.read).length
  const cur = loc.pathname.split('/')[2] || 'dash'
  const navIcon = { dash: 'grid', new: 'plus', requests: 'fileText', auths: 'shieldCheck', notifs: 'bell', profile: 'user', settings: 'settings' }
  const applyScn = v => {
    if (!v) return
    const ndb = JSON.parse(JSON.stringify(db))
    const res = applyScenario(ndb, U, v)
    if (!res) return
    save(ndb)
    nav(res.target)
    toast('Scenario loaded: ' + tr(res.label))
  }

  const onSearch = v => {
    setSq(v)
    if (!v) { setSres([]); return }
    const l = (U.role == 'student' ? db.reqs.filter(r => r.email == U.email) : db.reqs).filter(r => (r.id + r.fn + r.ln + r.email + r.uni).toLowerCase().includes(v.toLowerCase())).slice(0, 6)
    setSres(l)
  }
  const closeMob = () => setMobOpen(false)

  return <>
    <a className="skip-link" href="#main-content">{tr('Skip to content')}</a>
    <div className="flex min-h-screen">
    <aside id="sb" className={`sb ${SBc ? 'col' : ''} ${mobOpen ? 'open' : ''}`}>
      <div className="p-4 flex items-center justify-between gap-3 text-white">
        <img className="logo-hover" src={SBc ? LG.mark : LG.l212} alt="CODE 212" style={{ height: 34, maxWidth: '100%', cursor: 'pointer' }} onClick={() => { nav('/app/dash'); closeMob() }} />
        <button className="btn2 lg:hidden" style={{ padding: '.3rem .45rem', minHeight: 32, background: '#ffffff14', color: '#fff', borderColor: '#ffffff33' }} onClick={closeMob} aria-label="Close menu"><I name="x" size={16} /></button>
      </div>
      {navItems.map(n => <div key={n[0]} className={`nv ${cur == n[0] || (cur == 'request' && n[0] == 'requests') || (cur == 'auth' && n[0] == 'auths') ? 'on' : ''}`} onClick={() => { nav('/app/' + n[0]); closeMob() }}><span><I name={navIcon[n[0]]} size={18} /></span><span className="lb">{n[1]}</span></div>)}
      <div className="nv lb" onClick={() => { nav('/verify'); closeMob() }}><I name="search" size={18} /> <span>Public verification</span></div>
      <div className="nv" onClick={() => setSBc(v => !v)}><I name="panel" size={18} /> <span className="lb">Collapse</span></div>
      <div className="lb mx-4 my-3 p-2 rounded-xl bg-white"><img src={LG.uca} alt="Université Cadi Ayyad" style={{ height: 58, margin: 'auto' }} /></div>
    </aside>
    <div id="sbo" className="sbo" onClick={closeMob} style={mobOpen ? { display: 'block' } : undefined}></div>

    <div className="flex-1 min-w-0">
      <header className="top">
        <button className="btn2 lg:hidden" onClick={() => setMobOpen(v => !v)}><I name="menu" size={18} /></button>
        <div className="relative flex-1 max-w-md">
          <input className="in" placeholder="Search requests…" value={sq} onChange={e => onSearch(e.target.value)} />
          {sq && <div id="sr">{sres.length ? <div className="card dd p-2" style={{ left: 0, right: 'auto' }}>{sres.map(r => <div key={r.id} className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-sm" onClick={() => { nav('/app/request/' + r.id); setSq(''); setSres([]) }}><b>{r.id}</b> · {r.fn} {r.ln} {U.role == 'student' ? <StuBadge r={r} /> : <span className={`bdg b-${ST[r.status][1]}`}>{tr(ST[r.status][0])}</span>}</div>)}</div> : <div className="card dd p-3 text-sm text-slate-500" style={{ left: 0, right: 'auto' }}>No results</div>}</div>}
        </div>
        <span className="bdg b-amber hidden md:inline">Demo mode</span>
        <div className="ml-auto flex gap-2 items-center">
          <div className="scn"><label className="scn-lbl" htmlFor="c212scn">{tr('Demo scenario')}</label><select id="c212scn" className="lang-sel scn-sel" aria-label={tr('Demo scenario')} value="" onChange={e => applyScn(e.target.value)}><option value="">{tr('Scenario…')}</option>{SCENARIOS.map(s => <option key={s[0]} value={s[0]}>{tr(s[1])}</option>)}</select></div>
          <button className="btn2 icon-btn" onClick={feat.toggleTheme} aria-label={tr('Toggle dark mode')} title={tr('Toggle dark mode')}><I name={feat.theme === 'dark' ? 'sun' : 'moon'} size={16} /></button>
          <button className={`btn2 icon-btn ${feat.mask ? 'on' : ''}`} onClick={feat.toggleMask} aria-label={tr('Mask personal data')} title={tr('Mask personal data')}><I name="eye" size={16} /></button>
          <LangSwitch />
          <div className="relative">
            <button className="btn2" onClick={() => setDD(DD == 'n' ? '' : 'n')}><I name="bell" size={17} />{un ? <> <b className="text-[#D94A55]">{un}</b></> : ''}</button>
            {DD == 'n' && <div className="card dd p-2"><b className="text-sm p-2 block">Notifications</b>{myN_(db, U).slice(0, 5).map(n => <div key={n.id} className={`p-2 text-sm rounded-lg hover:bg-slate-50 cursor-pointer ${n.read ? 'text-slate-500' : 'font-semibold'}`} onClick={() => { setDD(''); nav(n.rid ? '/app/request/' + n.rid : '/app/notifs') }}>{n.t}</div>)}{!myN_(db, U).length && <div className="p-3 text-sm text-slate-500">Nothing new</div>}<button className="btn2 w-full justify-center mt-1" onClick={() => { setDD(''); nav('/app/notifs') }}>View all</button></div>}
          </div>
          <div className="relative">
            <button className="btn2" onClick={() => setDD(DD == 'p' ? '' : 'p')}><span className="hidden sm:inline">{U.name.split(' ')[0]} · {RO[U.role].split(' ')[0]}</span><span className="sm:hidden">{U.name.split(' ')[0]}</span> <I name="chevronDown" size={14} /></button>
            {DD == 'p' && <div className="card dd p-2"><div className="p-2 text-xs text-slate-500">Switch demo account</div>{db.users.map(u => <div key={u.id} className={`p-2 text-sm rounded-lg hover:bg-slate-50 cursor-pointer ${u.id == U.id ? 'font-bold' : ''}`} onClick={() => { setDD(''); login(u.id) }}>{u.name} <span className="text-xs text-slate-400">{RO[u.role]}</span></div>)}<div className="p-2 text-sm text-red-600 cursor-pointer border-t" onClick={() => { setDD(''); logout() }}>Sign out</div></div>}
          </div>
        </div>
      </header>
      <main id="main-content" className="p-4 lg:p-8">
        <div className="text-xs text-slate-500 mb-1">Home › {cr.map((c, i) => <span key={i}>{i ? ' › ' : ''}{Array.isArray(c) ? <a className="cursor-pointer text-[#AF3485]" onClick={() => nav('/app/' + c[0])}>{c[1]}</a> : c}</span>)}</div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-slate-500 mb-5">{sub}</p>
        {loc.pathname.endsWith('/dash') && <Tour role={U.role} nav={nav} />}
        {children}
      </main>
    </div>
    </div>
    <Consent />
  </>
}

export function Denied() { const { U } = useApp(); const nav = useNavigate(); return <Shell title="Access denied" sub="" cr={['Denied']}><div className="card text-center p-12"><div className="ic-xl"><I name="lock" size={40} /></div><h2 className="font-bold text-lg mt-2">Access denied</h2><p className="text-sm text-slate-500">Your role ({RO[U.role]}) cannot access this resource. The attempt was logged.</p><button className="btn mt-4" onClick={() => nav('/app/dash')}>Back to dashboard</button></div></Shell> }
export function NotFound() { const nav = useNavigate(); return <Shell title="Not found" sub="" cr={['404']}><div className="card text-center p-12"><div className="ic-xl"><I name="compass" size={40} /></div><h2 className="font-bold text-lg mt-2">404 — Page not found</h2><button className="btn mt-4" onClick={() => nav('/app/dash')}>Back to dashboard</button></div></Shell> }

export default function AppShell() {
  const { U } = useApp()
  const navItems = NAV[U.role].map(n => n[0])
  return <Routes>
    <Route path="dash" element={<Dashboard />} />
    <Route path="requests" element={<Requests />} />
    <Route path="request/:id" element={<RequestDetail />} />
    <Route path="new" element={U.role == 'student' ? <NewRequest /> : <Denied />} />
    <Route path="auths" element={<Auths />} />
    <Route path="auth/:id" element={<AuthDetail />} />
    <Route path="notifs" element={<Notifs />} />
    <Route path="profile" element={<Profile />} />
    <Route path="settings" element={U.role == 'admin' ? <Settings /> : <Denied />} />
    <Route path="done/:id" element={<Done />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
}
