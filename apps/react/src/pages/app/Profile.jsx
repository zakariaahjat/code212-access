import React, { useState } from 'react'
import { Shell } from '../AppShell.jsx'
import { useApp } from '../../lib/store.jsx'
import { RO } from '../../lib/core.js'

export default function Profile() {
  const { U, upd, toast, logout } = useApp()
  const [name, setName] = useState(U.name)
  const [tel, setTel] = useState(U.tel || '')
  const save = () => { upd(ndb => { const u = ndb.users.find(x => x.id == U.id); if (u) { u.name = name; u.tel = tel } }); toast('Profile updated (demo)') }
  return <Shell title="Profile" sub="Your account" cr={['Profile']}>
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card p-5 space-y-3">
        <b>Personal information</b>
        <div><label className="lbl">Full name</label><input className="in" value={name} onChange={e => setName(e.target.value)} /></div>
        <div><label className="lbl">Email (verified by Google)</label><input className="in" value={U.email} disabled /></div>
        <div><label className="lbl">Phone</label><input className="in" value={tel} onChange={e => setTel(e.target.value)} /></div>
        <button className="btn" onClick={save}>Save changes</button>
      </div>
      <div className="space-y-4">
        <div className="card p-5 text-sm space-y-1"><b>University</b><div>Université Mohammed V — Faculté des Sciences</div><div className="text-slate-500">Master 2 · Informatique</div></div>
        <div className="card p-5 text-sm space-y-1"><b>Account & session</b><div>Provider: Google OAuth (simulated)</div><div>Role: {RO[U.role]}</div><div>Signed in: {new Date().toLocaleString()}</div><button className="btn3 mt-2" onClick={logout}>Sign out</button></div>
      </div>
    </div>
  </Shell>
}
