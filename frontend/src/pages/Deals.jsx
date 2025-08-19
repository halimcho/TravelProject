import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../api.js'
import { t } from '../i18n.js'

function Card({p}){
  const img = p.images?.[0] || p.image || 'https://placehold.co/600x400'
  return (
    <Link to={`/products/${p.id}`} className="card" style={{display:'block', position:'relative'}}>
      <img src={img} alt={p.title} className="thumb" />
      <div style={{position:'absolute',top:10,left:10,background:'#ef4444',color:'#fff',borderRadius:8,padding:'4px 8px',fontSize:12,fontWeight:700}}>DEAL</div>
      <div style={{marginTop:8,fontWeight:800}}>{p.title}</div>
      <div className="price" style={{marginTop:6}}>
        {Number(p.price||0).toLocaleString()} 원
      </div>
      {p.rating ? <div style={{fontSize:12,color:'#6b7280'}}>★ {p.rating.toFixed(1)}</div> : null}
    </Link>
  )
}

export default function Deals(){
  const [rows,setRows]=useState([])
  const [loading,setLoading]=useState(true)

  useEffect(()=>{ (async()=>{
    setLoading(true)
    let list = []
    try{
      // 서버가 쿼리 필터를 지원하는 경우
      const r1 = await get('/products?is_deal=1')
      if(Array.isArray(r1?.data)) list = r1.data
    }catch{}
    if(!list.length){
      // 전체 받아와서 클라이언트 필터
      try{
        const r2 = await get('/products')
        const all = Array.isArray(r2?.data) ? r2.data : []
        list = all.filter(p => Number(p.is_deal||0)===1)
      }catch{ list = [] }
    }
    setRows(list); setLoading(false)
  })() },[])

  return (
    <div>
      <h2>{t('deals')}</h2>
      {loading ? (
        <div className="grid">
          {[...Array(8)].map((_,i)=>(
            <div key={i} className="card">
              <div className="thumb" />
              <div className="skel-line" />
              <div className="skel-line" />
            </div>
          ))}
        </div>
      ) : rows.length===0 ? (
        <div className="card empty">특가 상품이 없습니다.</div>
      ) : (
        <div className="grid">
          {rows.map(p => <Card key={p.id} p={p} />)}
        </div>
      )}
    </div>
  )
}
