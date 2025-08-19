import { useEffect, useState } from 'react'
import { get } from '../api.js'
import { useParams, Link } from 'react-router-dom'

export default function NoticeDetail(){
  const {id}=useParams()
  const [n,setN]=useState(null)
  useEffect(()=>{ (async()=>{ const r = await get('/notices/'+id); if(!r.error) setN(r.data) })() },[id])
  if(!n) return null
  return (
    <div className="card">
      <Link to="/notices" style={{fontSize:12}}>← 목록</Link>
      <h2 style={{marginTop:6}}>{n.title}</h2>
      <div style={{color:'#6b7280',fontSize:12,margin:'6px 0 14px'}}>{new Date(n.created_at).toLocaleString()}</div>
      <div style={{whiteSpace:'pre-wrap',lineHeight:1.65}}>{n.content}</div>
    </div>
  )
}
