import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { myN_, fd } from '../../lib/core.js'
import { tr } from '../../lib/i18n.jsx'

const CAT_COLOR = { Status: 'cyan', Complement: 'amber', Authorization: 'green', Workflow: 'indigo' }

export default function Notifs() {
  const { db, U, upd, NF, setNF } = useApp()
  const nav = useNavigate()
  const [unreadOnly, setUnreadOnly] = useState(false)
  const cats = ['All', 'Status', 'Complement', 'Authorization', 'Workflow']
  const all = myN_(db, U)
  const l = all.filter(n => (NF == 'All' || n.cat == NF) && (!unreadOnly || !n.read))
  const nopen = id => {
    const n = db.notifs.find(x => x.id == id)
    upd(ndb => { const y = ndb.notifs.find(x => x.id == id); if (y) y.read = 1 })
    if (n?.rid) nav('/app/request/' + n.rid)
  }
  const ntoggle = id => upd(ndb => { const n = ndb.notifs.find(x => x.id == id); if (n) n.read = n.read ? 0 : 1 })
  const nall = () => upd(ndb => { myN_(ndb, U).forEach(n => n.read = 1) })
  return <Shell title="Notifications" sub="Alerts and updates" cr={['Notifications']}>
    <div className="flex gap-2 flex-wrap mb-4 items-center">
      {cats.map(c => <button key={c} className={NF == c ? 'btn' : 'btn2'} onClick={() => setNF(c)}>{tr(c)}{c == 'All' ? ` (${all.filter(n => !n.read).length})` : ''}</button>)}
      <button className={unreadOnly ? 'btn' : 'btn2'} onClick={() => setUnreadOnly(v => !v)}>{tr('Unread only')}</button>
      <button className="btn2 ml-auto" onClick={nall}>{tr('Mark all read')}</button>
    </div>
    <div className="card">
      {l.length ? l.map(n => <div key={n.id} className="p-4 border-b flex gap-3 items-start">
        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${n.read ? 'bg-slate-200' : 'bg-[#AF3485]'}`}></div>
        <div className="flex-1 min-w-0"><div className={`text-sm ${n.read ? '' : 'font-semibold'}`}>{n.t}</div><div className="text-xs text-slate-500 flex gap-2 items-center flex-wrap mt-1"><span className={`bdg b-${CAT_COLOR[n.cat] || 'slate'}`}>{tr(n.cat)}</span><span>{fd(n.d)}</span>{n.rid ? <span>· {n.rid}</span> : ''}</div></div>
        <div className="flex gap-1 shrink-0">
          {n.rid ? <button className="btn2" style={{ padding: '.2rem .55rem', minHeight: 30 }} onClick={() => nopen(n.id)}>{tr('Open')}</button> : ''}
          <button className="btn2" style={{ padding: '.2rem .55rem', minHeight: 30 }} onClick={() => ntoggle(n.id)}>{n.read ? tr('Mark unread') : tr('Mark read')}</button>
        </div>
      </div>) : <div className="text-center py-12 text-slate-500"><div className="empty-ic"><I name="bell" size={34} /></div><b>{tr('Nothing here')}</b><div className="text-sm mt-1">{tr('You are all caught up.')}</div></div>}
    </div>
  </Shell>
}
