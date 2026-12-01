import React from 'react'
import { useNavigate } from 'react-router-dom'
import { PubNav, PubFoot } from '../components/PublicLayout.jsx'
import { I } from '../lib/icons.jsx'
import { LG } from '../logos.js'
import { SD } from '../lib/serviceData.js'
import { useApp } from '../lib/store.jsx'

export default function Landing() {
  const nav = useNavigate()
  const { U } = useApp()
  return <>
    <PubNav />
    <main>
      <section className="hero" id="hero" aria-labelledby="hero-title">
        <div className="hero-parallax" aria-hidden="true"><div className="hero-media"><img className="hero-img" src="assets/hero.jpg" alt="" fetchPriority="high" /></div></div>
        <div className="hero-veil" aria-hidden="true"></div>
        <div className="hero-grid" aria-hidden="true"></div>
        <div className="hero-orb hero-orb-a" aria-hidden="true"></div>
        <div className="hero-orb hero-orb-b" aria-hidden="true"></div>
        <div className="max-w-6xl mx-auto px-5 py-20 md:py-24 hero-inner">
          <div className="hero-copy">
            <div className="hero-eyebrow hero-reveal"><span className="hero-dot"></span> UNIVERSITÉ CADI AYYAD — MARRAKECH</div>
            <h1 id="hero-title" className="hero-title hero-reveal">Access to <span className="gt">Code 212</span><br className="hidden md:block" /> and the Digital Library, fully online.</h1>
            <p className="hero-sub hero-reveal">Submit one request, follow every validation step and receive a QR-verifiable authorization — no paper, no travel.</p>
            <div className="hero-actions hero-reveal">
              <button className="btn hero-btn" onClick={() => nav(U ? '/app/new' : '/login')}><I name="plus" size={18} /> Submit an Access Request <I name="arrowRight" size={17} className="arrow" /></button>
              <button className="btn2 hero-btn2" onClick={() => nav(U ? '/app/requests' : '/login')}><I name="search" size={17} /> Track My Request</button>
            </div>
            <div className="hero-stats hero-reveal">{[['5–12 d', 'Avg. processing'], ['QR', 'Instant verification'], ['0', 'Paper forms']].map(s => <div className="glass" key={s[1]}><b>{s[0]}</b><span>{s[1]}</span></div>)}</div>
          </div>
          <div className="hero-visual hero-reveal" aria-hidden="true">
            <div className="hero-card hero-card-main">
              <div className="hero-card-top"><img src={LG.l212} alt="" /><span className="hero-card-label">CODE 212 ACCESS</span></div>
              <div className="hero-card-title">Authorization issued</div>
              <div className="hero-card-line"><span>Reference</span><b>AUT-2026-0001</b></div>
              <div className="hero-card-line"><span>Validity</span><b>Verified</b></div>
              <div className="hero-card-line"><span>Status</span><b style={{ color: '#9ff2d2' }}>Active</b></div>
              <div className="hero-qr"><div className="hero-qr-box"></div><div><b>QR verifiable</b><span>Instant check</span></div></div>
            </div>
            <div className="hero-card hero-card-float">
              <div className="hero-float-row"><span className="hero-float-ic"><I name="shieldCheck" size={18} /></span><div><b>Validation</b><span>Director · SG · VP</span></div></div>
            </div>
          </div>
        </div>
        <div className="hero-scroll" aria-hidden="true"><span>SCROLL</span><i></i></div>
      </section>

      <section className="reveal section-band"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">CHOOSE YOUR ACCESS</div><h2 className="section-title">One request, three ways to explore</h2><p className="section-sub">Pick the service that fits your academic work — or combine them in a single request.</p></div></div>
        <div className="grid md:grid-cols-3 gap-4">{Object.entries(SD).map(([key, s]) => <a className="card kpi service-card p-6" href={`#/service/${key}`} key={key}><span className="icon-tile"><I name={s.icon} size={22} /></span><h3 className="font-bold text-lg mt-4">{s.title}</h3><p className="text-sm text-slate-500 mt-1">{s.lead}</p><span className="explore">Explore <I name="arrowRight" size={14} /></span></a>)}</div>
      </div></section>

      <section className="reveal section-band alt"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">THE PROCESS</div><h2 className="section-title">From sign-in to QR authorization</h2><p className="section-sub">Five clear steps, with every validation visible in your dashboard.</p></div></div>
        <div className="steps-track">{[['Sign in with Google', 'user'], ['Fill the 6-step form', 'fileText'], ['Instruction by Code 212', 'clipboard'], ['Visas: Director · SG · VP', 'stamp'], ['Authorization + QR code', 'qr']].map((s, i) => <div className="card step-card p-4" key={i}><span className="step-ic"><I name={s[1]} size={18} /></span><div className="stp on mb-2">{i + 1}</div><div className="text-sm font-semibold">{s[0]}</div></div>)}</div>
      </div></section>

      <section className="reveal section-band"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">BEFORE YOU APPLY</div><h2 className="section-title">Eligibility & documents</h2><p className="section-sub">Have these ready so your request moves without delays.</p></div></div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card info-card p-6"><h3 className="font-bold mb-3"><span className="info-icon"><I name="userCheck" size={17} /></span> Eligibility</h3><ul className="check-list"><li>Student enrolled outside Université Cadi Ayyad</li><li>Valid student card for the current academic year</li><li>Academic or research purpose</li></ul></div>
          <div className="card info-card p-6"><h3 className="font-bold mb-3"><span className="info-icon"><I name="fileText" size={17} /></span> Required documents</h3><ul className="check-list"><li>CIN or passport (PDF, JPG, PNG)</li><li>Valid student card</li><li>Signed commitment (accepted online)</li></ul></div>
        </div>
      </div></section>

      <section className="reveal section-band alt"><div className="max-w-3xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">GOOD TO KNOW</div><h2 className="section-title">Questions, answered</h2><p className="section-sub">The essentials about timing, periods and verification.</p></div></div>
        <div className="faq-card">{[['How long does processing take?', 'Typically 5 to 12 working days depending on the validation circuit.'], ['Can I request a different period?', 'Yes, but the administration decides the granted services and period (RG-06).'], ['How do I prove my authorization?', 'Show the PDF: its QR code opens the public verification page.']].map(f => <details key={f[0]}><summary>{f[0]}<span className="faq-ic"><I name="plus" size={14} /></span></summary><p>{f[1]}</p></details>)}</div>
      </div></section>
    </main>
    <PubFoot />
  </>
}
