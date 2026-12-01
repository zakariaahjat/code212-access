import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { PubNav, PubFoot } from '../components/PublicLayout.jsx'
import { I } from '../lib/icons.jsx'
import { SD } from '../lib/serviceData.js'
import { useApp } from '../lib/store.jsx'

export default function ServicePage() {
  const { k } = useParams()
  const nav = useNavigate()
  const { U } = useApp()
  const s = SD[k]
  if (!s) return <>
    <PubNav />
    <main><section className="section-band"><div className="max-w-3xl mx-auto px-5 py-20 text-center"><div className="icon-tile mx-auto"><I name="compass" size={24} /></div><h1 className="section-title mt-4">Service not found</h1><p className="section-sub mx-auto">This access path does not exist. Choose one of the three services from the portal.</p><button className="btn mt-5" onClick={() => nav('/')}><I name="arrowLeft" size={16} /> Back to portal</button></div></section></main>
    <PubFoot />
  </>
  const others = Object.entries(SD).filter(x => x[0] != k)
  return <>
    <PubNav />
    <main>
      <section className="svc-hero" style={{ '--svc': s.color }}>
        <div className="svc-hero-media" aria-hidden="true"><img src="assets/hero.jpg" alt="" fetchPriority="high" /></div>
        <div className="svc-hero-veil" aria-hidden="true"></div>
        <div className="max-w-6xl mx-auto px-5 py-16 md:py-20 svc-hero-inner">
          <div className="svc-crumb">CODE 212 ACCESS <span>/</span> {s.label}</div>
          <div className="svc-hero-grid">
            <div>
              <div className="svc-eyebrow"><I name={s.icon} size={16} /> {s.label}</div>
              <h1 className="svc-title">{s.title}</h1>
              <p className="svc-lead">{s.lead}</p>
              <div className="hero-actions">
                <button className="btn hero-btn" onClick={() => nav(U ? '/app/new' : '/login')}><I name="plus" size={17} /> Request this access <I name="arrowRight" size={16} className="arrow" /></button>
                <button className="btn2 hero-btn2" onClick={() => nav('/')}><I name="grid" size={16} /> All services</button>
              </div>
            </div>
            <div className="svc-facts">{s.stats.map(x => <div className="glass" key={x[1]}><b>{x[0]}</b><span>{x[1]}</span></div>)}</div>
          </div>
        </div>
      </section>

      <section className="reveal section-band"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">WHAT YOU GET</div><h2 className="section-title">Built for serious academic work</h2><p className="section-sub">Everything in {s.title.toLowerCase()} is covered by the same request and the same decision trail.</p></div></div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">{s.highlights.map(x => <div className="card service-card p-6" key={x[1]}><span className="icon-tile"><I name={x[0]} size={22} /></span><h3 className="font-bold mt-4">{x[1]}</h3><p className="text-sm text-slate-500 mt-1">{x[2]}</p></div>)}</div>
      </div></section>

      <section className="reveal section-band alt"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">INSIDE THE SERVICE</div><h2 className="section-title">What access actually includes</h2></div></div>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="card p-6 lg:col-span-2 svc-prose">{s.intro.map((p, i) => <p key={i}>{p}</p>)}<h3 className="font-bold mt-5 mb-3">Available during your period</h3><ul className="check-list">{s.facilities.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="card p-6 svc-aside"><div className="aside-ic"><I name="info" size={22} /></div><h3 className="font-bold mt-3">At a glance</h3><div className="text-sm text-slate-500 mt-1">The essentials before you start.</div><div className="aside-list">{[['userCheck', 'Eligibility', 'Outside UCA, valid student card'], ['fileCheck', 'Documents', 'ID + card + commitment'], ['calendar', 'Validity', 'Set by the final decision'], ['qr', 'Proof', 'PDF with QR verification']].map(x => <div className="aside-row" key={x[1]}><I name={x[0]} size={18} /><div><b>{x[1]}</b><span>{x[2]}</span></div></div>)}</div></div>
        </div>
      </div></section>

      <section className="reveal section-band"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">YOUR PATH TO ACCESS</div><h2 className="section-title">Five steps, fully traceable</h2><p className="section-sub">Each stage is recorded in your dashboard with date, actor and decision.</p></div></div>
        <div className="steps-track">{s.steps.map((x, i) => <div className="card step-card p-4" key={i}><span className="step-ic"><I name={x[1]} size={18} /></span><div className="stp on mb-2">{i + 1}</div><div className="text-sm font-semibold">{x[0]}</div></div>)}</div>
      </div></section>

      <section className="reveal section-band alt"><div className="max-w-6xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">BEFORE YOU APPLY</div><h2 className="section-title">Eligibility & required documents</h2><p className="section-sub">Prepare these once — the same file is used for every service.</p></div></div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="card info-card p-6"><h3 className="font-bold mb-3"><span className="info-icon"><I name="userCheck" size={17} /></span> Who can apply</h3><ul className="check-list">{s.who.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div className="card info-card p-6"><h3 className="font-bold mb-3"><span className="info-icon"><I name="fileText" size={17} /></span> Documents to upload</h3><ul className="check-list">{s.docs.map(x => <li key={x}>{x}</li>)}</ul></div>
        </div>
      </div></section>

      <section className="reveal section-band"><div className="max-w-3xl mx-auto px-5 py-14">
        <div className="section-head"><div><div className="section-kicker">GOOD TO KNOW</div><h2 className="section-title">Questions about {s.title}</h2></div></div>
        <div className="faq-card">{s.faq.map(f => <details key={f[0]}><summary>{f[0]}<span className="faq-ic"><I name="plus" size={14} /></span></summary><p>{f[1]}</p></details>)}</div>
      </div></section>

      <section className="svc-cta"><div className="max-w-6xl mx-auto px-5 py-12 flex gap-6 items-center justify-between flex-wrap">
        <div><div className="section-kicker" style={{ color: '#f7b8e2' }}>READY TO BEGIN?</div><h2 className="section-title mt-1" style={{ color: '#fff' }}>Request {s.title} in a few minutes</h2><p className="section-sub" style={{ color: '#ead7e6' }}>Sign in with Google, complete six guided steps and follow every validation from your dashboard.</p></div>
        <div className="flex gap-2 flex-wrap"><button className="btn hero-btn" onClick={() => nav(U ? '/app/new' : '/login')}><I name="plus" size={17} /> New access request</button><button className="btn2 hero-btn2" onClick={() => nav('/')}><I name="arrowLeft" size={16} /> Back to portal</button></div>
      </div></section>

      <section className="section-band"><div className="max-w-6xl mx-auto px-5 py-10"><div className="section-kicker">KEEP EXPLORING</div><div className="grid md:grid-cols-2 gap-4 mt-4">{others.map(([key, o]) => <a className="card service-card p-5 flex items-center gap-4" href={`#/service/${key}`} key={key}><span className="icon-tile"><I name={o.icon} size={21} /></span><span className="min-w-0"><b className="block">{o.title}</b><span className="text-sm text-slate-500">{o.label.toLowerCase()} access</span></span><span className="explore ml-auto"><I name="arrowRight" size={15} /></span></a>)}</div></div></section>
    </main>
    <PubFoot />
  </>
}
