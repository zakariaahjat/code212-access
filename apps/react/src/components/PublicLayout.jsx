import React from 'react'
import { useNavigate } from 'react-router-dom'
import { LG } from '../logos.js'
import { I } from '../lib/icons.jsx'
import { LangSwitch } from '../lib/i18n.jsx'

export function PubNav() {
  const nav = useNavigate()
  return <header className="pubnav"><div className="max-w-6xl mx-auto flex justify-between items-center gap-3 px-5 py-4 flex-wrap sm:flex-nowrap">
    <img className="logo-hover" src={LG.l212} alt="CODE 212 ACCESS" style={{ height: 40, cursor: 'pointer' }} onClick={() => nav('/')} />
    <div className="flex gap-2 shrink-0 items-center">
      <LangSwitch />
      <button className="btn2 ghost" onClick={() => nav('/verify')}><I name="shieldCheck" size={16} /> <span className="hidden sm:inline">Verify</span></button>
      <button className="btn" onClick={() => nav('/login')}><I name="user" size={16} /> <span className="hidden sm:inline">Sign in</span></button>
    </div>
  </div></header>
}

export function PubFoot() {
  return <>
    <section className="partner-strip border-t"><div className="max-w-6xl mx-auto px-5 py-8 flex items-center justify-center gap-12 flex-wrap"><img src={LG.men} alt="Ministère de l'Éducation nationale" style={{ height: 84 }} /><img src={LG.uca} alt="Université Cadi Ayyad" style={{ height: 84 }} /></div></section>
    <footer className="site-footer text-slate-300 text-sm p-8 text-center"><img className="mx-auto mb-3" src={LG.l212} alt="CODE 212" style={{ height: 34 }} />Université Cadi Ayyad · Centre Code 212 · Marrakech, Maroc · code212@uca.ma<br /><span className="opacity-60">Frontend demo — sign-in, email and signatures are simulated.</span></footer>
  </>
}
