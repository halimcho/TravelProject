import { useEffect, useState } from 'react'
import { get } from '../api.js'
import { Link } from 'react-router-dom'

export default function Notices(){
  const [rows,setRows]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')

  async function load(){
    setLoading(true)
    setError('')
    const r = await get('/notices')
    if(r?.error){
      setError(r.error.message || '불러오는 중 오류가 발생했습니다.')
      setRows([])
    }else{
      setRows(r.data || [])
    }
    setLoading(false)
  }

  useEffect(()=>{ load() },[])

  async function seed(){
    await get('/notices/seed') 
    await load()
  }

  return (
    <div>
      <h2>공지사항</h2>

      {loading ? (
        <div className="skeleton-lines">
          <div className="skel-line"></div>
          <div className="skel-line"></div>
          <div className="skel-line"></div>
        </div>
      ) : error ? (
        <div className="empty">{error}</div>
      ) : rows.length === 0 ? (
        <div className="empty">
          등록된 공지가 없습니다.
          <div style={{marginTop:10}}>
            <button className="btn" onClick={seed}>샘플 불러오기</button>
          </div>
        </div>
      ) : (
        <div className="list">
          {rows.map(n=>(
            <Link key={n.id} to={`/notices/${n.id}`} className="list-item">
              <div className="list-title">{n.title}</div>
              <div className="list-sub">{n.excerpt}</div>
              <div className="list-date">{new Date(n.created_at).toLocaleDateString()}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
