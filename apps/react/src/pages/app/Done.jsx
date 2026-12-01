import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Shell } from '../AppShell.jsx'
import { I } from '../../lib/icons.jsx'

export default function Done() {
  const { id } = useParams()
  const nav = useNavigate()
  return <Shell title="Confirmation" sub="" cr={['Confirmation']}>
    <div className="card text-center p-10 max-w-xl mx-auto">
      <div className="pop ic-xl"><I name="checkCircle" size={44} /></div>
      <h2 className="text-xl font-bold mt-2">Request submitted</h2>
      <p className="text-sm text-slate-500 mt-1">Your reference number</p>
      <div className="text-2xl font-bold my-2" style={{ color: 'var(--pri)' }}>{id}</div>
      <p className="text-sm text-slate-500">A confirmation email was sent (simulated). Your request is now <b>Soumise</b> and visible to the Code 212 team.</p>
      <div className="flex gap-2 justify-center mt-5"><button className="btn" onClick={() => nav('/app/request/' + id)}>Track request</button><button className="btn2" onClick={() => nav('/app/dash')}>Dashboard</button></div>
    </div>
  </Shell>
}
