import React from 'react'
import { useNavigate } from 'react-router-dom'
import { PubNav } from '../components/PublicLayout.jsx'
import { I } from '../lib/icons.jsx'
import { LG } from '../logos.js'
import { RO } from '../lib/core.js'
import { useApp } from '../lib/store.jsx'

const RCOL = { student: '#15966A', agent: '#AF3485', director: '#7E2266', sg: '#C8479C', vp: '#4A1540', admin: '#E7A33E' }
const ini = n => n.replace(/^Pr\.\s*/, '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
const GG = () => <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>

function RoleBtn({ u, i, onClick }) {
  return <button className="role" style={{ animationDelay: (.35 + i * .07) + 's' }} onClick={onClick}>
    <span className="av" style={{ background: `linear-gradient(135deg,${RCOL[u.role]},${RCOL[u.role]}99)` }}>{ini(u.name)}</span>
    <span className="min-w-0 text-left"><b className="block truncate text-sm">{u.name}</b><small>{RO[u.role]}</small></span>
    <i><I name="arrowRight" size={16} /></i>
  </button>
}

export default function Login() {
  const { db, login } = useApp()
  const students = db.users.filter(u => ['s1', 's2', 's3'].includes(u.id))
  const staff = db.users.filter(u => u.role != 'student')
  return <div className="loginbg">
    <div className="loginbg-media" aria-hidden="true"><img src="assets/hero.jpg" alt="" fetchPriority="high" /></div>
    <div className="dots"></div>
    <PubNav />
    <div className="max-w-6xl mx-auto px-5 pb-14 login-grid">
      <div className="lg-in text-white">
        <img className="logo-intro" src={LG.l212} alt="CODE 212 ACCESS" style={{ height: 78 }} />
        <h1 className="text-3xl md:text-5xl font-bold mt-6 leading-tight">Your gateway to <span className="gt">Code 212</span> and the Digital Library</h1>
        <p className="mt-4 opacity-80 max-w-md">Submit once, follow every validation step and receive an official authorization you can verify with a QR code.</p>
        <div className="grid grid-cols-3 gap-3 mt-8 max-w-md">{[['6', 'Simple steps'], ['QR', 'Instant proof'], ['100%', 'Online']].map(s => <div className="glass" key={s[1]}><b className="text-xl">{s[0]}</b><div className="text-xs opacity-70">{s[1]}</div></div>)}</div>
        <div className="flex gap-3 mt-8 items-center flex-wrap"><div className="chip"><img src={LG.uca} alt="UCA" style={{ height: 52 }} /></div><div className="chip"><img src={LG.men} alt="Ministère" style={{ height: 52 }} /></div></div>
      </div>
      <div className="glassc lg-in2">
        <h2 className="text-2xl font-bold">Welcome</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--mu)' }}>Students sign in with Google — no password, no manual registration. Your verified email links all your requests.</p>
        <button className="gbtn mt-5" onClick={() => login('s1')}><GG /><span>Continue with Google</span></button>
        <p className="text-[11px] mt-2" style={{ color: 'var(--mu)' }}>Simulated: no real Google OAuth in this demo (signs in as the demo student).</p>
        <div className="divl"><span>or explore a demo role</span></div>
        <div className="grid gap-2">{students.map((u, i) => <RoleBtn key={u.id} u={u} i={i} onClick={() => login(u.id)} />)}</div>
        <div className="text-[11px] my-2" style={{ color: 'var(--mu)' }}>Administrative accounts are managed separately:</div>
        <div className="grid sm:grid-cols-2 gap-2">{staff.map((u, i) => <RoleBtn key={u.id} u={u} i={i + 1} onClick={() => login(u.id)} />)}</div>
        <div className="text-[11px] mt-3 text-center" style={{ color: 'var(--mu)' }}>By continuing, you accept the institutional access and data-use policy. <a className="cursor-pointer" style={{ color: 'var(--pri)' }}>View policy</a></div>
      </div>
    </div>
  </div>
}
