import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'
import { useApp } from '../../lib/store.jsx'
import { myN_, fd } from '../../lib/core.js'

export default function Notifs() {
  const { db, U, upd, NF, setNF } = useApp()
  const nav = useNavigate()
  const cats = ['All', 'Status', 'Complement', 'Authorization', 'Workflow']
  const l = myN_(db, U).filter(n => NF == 'All' || n.cat == NF)
  const nread = id => { upd(ndb => { const n = ndb.notifs.find(x => x.id == id); if (n) n.read = 1 }); const n = db.notifs.find(x => x.id == id); if (n?.rid) nav('/app/request/' + n.rid) }
  const nall = () => upd(ndb => { myN_(ndb, U).forEach(n => n.read = 1) })
  return <Shell title="Notifications" sub="Alerts and updates" cr={['Notifications']}>
    <div className="flex gap-2 flex-wrap mb-4 items-center">
      {cats.map(c => <button key={c} className={NF == c ? 'btn' : 'btn2'} onClick={() => setNF(c)}>{c}</button>)}
      <button className="btn2 ml-auto" onClick={nall}>Mark all read</button>
    </div>
    <div className="card">
      {l.length ? l.map(n => <div key={n.id} className="p-4 border-b flex gap-3 cursor-pointer hover:bg-slate-50" onClick={() => nread(n.id)}>
        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${n.read ? 'bg-slate-200' : 'bg-[#AF3485]'}`}></div>
        <div className="flex-1"><div className={`text-sm ${n.read ? '' : 'font-semibold'}`}>{n.t}</div><div className="text-xs text-slate-500"><span className="bdg b-slate">{n.cat}</span> {fd(n.d)}{n.rid ? ' · ' + n.rid : ''}</div></div>
      </div>) : <div className="text-center py-12 text-slate-500"><div className="empty-ic"><I name="bell" size={34} /></div>No notifications</div>}
    </div>
  </Shell>
}
