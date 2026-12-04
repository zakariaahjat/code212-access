import React, { useEffect, useRef } from 'react'
import { I } from '../lib/icons.jsx'
import { ST, AS, stA, STU_STATE, stuState } from '../lib/core.js'
import { tr } from '../lib/i18n.jsx'

export function Badge({ c, children, className = '' }) { return <span className={`bdg b-${c} ${className}`.trim()}>{children}</span> }
export function SBadge({ s }) { const x = ST[s] || ['?', 'slate']; return <Badge c={x[1]}>{tr(x[0])}</Badge> }
export function StuBadge({ r }) { const x = STU_STATE[stuState(r)] || STU_STATE.wait; return <Badge c={x[1]}>{tr(x[0])}</Badge> }
export function ABadge({ a }) { const s = stA(a), x = AS[s] || AS.active; return <Badge c={x[1]}>{tr(x[0])}</Badge> }
export function Icon(props) { return <I {...props} /> }

export function Toasts({ items }) {
  return <div className="ts" id="ts">{items.map(t => <div key={t.id} className={'card toast px-4 py-2 text-sm fade ' + (t.e ? 'text-red-700' : '')} style={{ borderColor: t.e ? '#D94A55' : '#15966A' }}><I name={t.e ? 'alert' : 'checkCircle'} size={16} /><span>{t.m}</span></div>)}</div>
}

export function Modal({ modal, onClose }) {
  if (!modal) return null
  return <div id="md" className="ovl" onClick={e => { if (e.target === e.currentTarget) onClose() }}><div className={`card mdl fade ${modal.cls || ''}`}>{modal.content}</div></div>
}

export function useReveal(dep) {
  useEffect(() => {
    const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches
    const els = [...document.querySelectorAll('.reveal')]
    if (!els.length) return
    if (RM() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) } }), { threshold: .1, rootMargin: '0px 0px -40px 0px' })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [dep])
}

export function useCounters(dep) {
  useEffect(() => {
    const RM = matchMedia('(prefers-reduced-motion:reduce)').matches
    document.querySelectorAll('.cnt').forEach(e => {
      const n = +e.dataset.n || 0; if (RM || !n) { e.textContent = n; return }
      const t0 = performance.now(); (function f(t) { const p = Math.min(1, (t - t0) / 900); e.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f) })(t0)
    })
  }, [dep])
}

export function useHeroMotion(dep) {
  useEffect(() => {
    const h = document.getElementById('hero')
    if (!h || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    let f = 0
    const move = e => { const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; cancelAnimationFrame(f); f = requestAnimationFrame(() => { h.style.setProperty('--px', (x * 16).toFixed(1) + 'px'); h.style.setProperty('--py', (y * 10).toFixed(1) + 'px') }) }
    const leave = () => { cancelAnimationFrame(f); h.style.setProperty('--px', '0px'); h.style.setProperty('--py', '0px') }
    h.addEventListener('pointermove', move); h.addEventListener('pointerleave', leave)
    return () => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerleave', leave) }
  }, [dep])
}
