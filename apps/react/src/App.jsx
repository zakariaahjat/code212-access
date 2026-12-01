import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom'
import { StoreProvider, useApp } from './lib/store.jsx'
import { I18nProvider, useI18nDom } from './lib/i18n.jsx'
import { Toasts, Modal, useReveal, useCounters, useHeroMotion } from './components/ui.jsx'
import { LG } from './logos.js'
import Landing from './pages/Landing.jsx'
import ServicePage from './pages/ServicePage.jsx'
import Login from './pages/Login.jsx'
import Verify from './pages/Verify.jsx'
import AppShell from './pages/AppShell.jsx'

function Splash() {
  const [hide, setHide] = useState(false)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const RM = matchMedia('(prefers-reduced-motion:reduce)').matches
    const t = setTimeout(() => setHide(true), RM ? 200 : 1700)
    const t2 = setTimeout(() => setGone(true), RM ? 400 : 2200)
    return () => { clearTimeout(t); clearTimeout(t2) }
  }, [])
  if (gone) return null
  return <div id="splash" className={hide ? 'hide' : ''} aria-hidden="true">
    <div className="text-center">
      <img className="logo-intro" src={LG.l212} alt="CODE 212" style={{ height: 76, margin: 'auto' }} />
      <div className="ld"><i></i></div>
      <div className="text-xs mt-4" style={{ color: '#e8c9de', letterSpacing: '.3em' }}>ACCESS</div>
    </div>
  </div>
}

function RouteEffects() {
  const loc = useLocation()
  const dep = loc.pathname + loc.search + loc.hash
  useReveal(dep)
  useCounters(dep)
  useHeroMotion(loc.pathname)
  useI18nDom(dep)
  return null
}

function AppRoutes() {
  const { U, toasts, modal, setModal, DD, setDD } = useApp()
  const loc = useLocation()
  useEffect(() => { setDD(''); setModal(null); window.scrollTo(0, 0) }, [loc.pathname]) // eslint-disable-line
  useEffect(() => {
    const onClick = e => { if (DD && !e.target.closest('.dd') && !e.target.closest('header button')) setDD('') }
    addEventListener('click', onClick); return () => removeEventListener('click', onClick)
  }, [DD, setDD])

  return <>
    <RouteEffects />
    <div id="app" className="pgin">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/service/:k" element={<ServicePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/verify/:token" element={<Verify />} />
        <Route path="/app/*" element={U ? <AppShell /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </div>
    <Modal modal={modal} onClose={() => setModal(null)} />
    <Toasts items={toasts} />
  </>
}

export default function App() {
  return <I18nProvider>
    <StoreProvider>
      <Splash />
      <AppRoutes />
    </StoreProvider>
  </I18nProvider>
}
