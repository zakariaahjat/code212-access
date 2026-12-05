import React, { useState } from 'react'
import { Shell } from '../AppShell.jsx'
import { useApp } from '../../lib/store.jsx'
import { RO } from '../../lib/core.js'
import { I } from '../../lib/icons.jsx'

const photoSquare = (file, size = 256) => new Promise((ok, no) => {
  const r = new FileReader()
  r.onerror = () => no(r.error)
  r.onload = () => {
    const img = new Image()
    img.onerror = () => no(new Error('bad image'))
    img.onload = () => {
      const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2
      const c = document.createElement('canvas'); c.width = c.height = size
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size)
      g.drawImage(img, sx, sy, s, s, 0, 0, size, size)
      ok(c.toDataURL('image/jpeg', .86))
    }
    img.src = r.result
  }
  r.readAsDataURL(file)
})

export default function Profile() {
  const { U, upd, toast, logout } = useApp()
  const [name, setName] = useState(U.name)
  const [tel, setTel] = useState(U.tel || '')
  const save = () => { upd(ndb => { const u = ndb.users.find(x => x.id == U.id); if (u) { u.name = name; u.tel = tel } }); toast('Profile updated (demo)') }
  const onPhoto = async e => {
    const f = e.target.files && e.target.files[0]
    if (!f) return
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(f.type)) { toast('Please choose a PNG, JPG or WEBP image', 1); e.target.value = ''; return }
    try {
      const data = await photoSquare(f, 256)
      upd(ndb => { const u = ndb.users.find(x => x.id == U.id); if (u) u.photo = data })
      toast('Profile photo updated')
    } catch (err) {
      console.error(err)
      toast('Could not load this image', 1)
    } finally { e.target.value = '' }
  }
  const removePhoto = () => {
    upd(ndb => { const u = ndb.users.find(x => x.id == U.id); if (u) u.photo = '' })
    toast('Profile photo removed')
  }
  return <Shell title="Profile" sub="Your account" cr={['Profile']}>
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card p-5 space-y-3">
        <b>Personal information</b>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="shrink-0">
            {U.photo
              ? <img src={U.photo} alt="Profile photo" className="w-28 h-28 rounded-xl object-cover border" style={{ aspectRatio: '1 / 1' }} />
              : <div className="w-28 h-28 rounded-xl border bg-slate-100 grid place-items-center text-slate-400">{I('user', 36)}</div>}
          </div>
          <div className="text-sm">
            <div className="font-semibold mb-1">Profile photo</div>
            <div className="text-xs text-slate-500 mb-2">Square photo (1:1). It will appear on your certificate and PDF.</div>
            <div className="flex gap-2 flex-wrap">
              <label className="btn2 cursor-pointer" style={{ padding: '.35rem .7rem', minHeight: 32 }}>
                {I('upload', 14)} Upload photo
                <input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={onPhoto} />
              </label>
              {U.photo ? <button className="btn3" style={{ padding: '.35rem .7rem', minHeight: 32 }} onClick={removePhoto}>Remove</button> : null}
            </div>
          </div>
        </div>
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
