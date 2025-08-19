import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../api.js'
import { t } from '../i18n.js'

function Card({p}){
  const img = p.images?.[0] || p.image || 'https://placehold.co/600x400'
  return (
    <Link to={`/products/${p.id}`} className="card" style={{display:'block'}}>
      <img src={img} alt={p.title} className="thumb" />
      <div style={{marginTop:8,fontWeight:800}}>{p.title}</div>
      <div className="price" style={{marginTop:6}}>
        {Number(p.price||0).toLocaleString()} 원
      </div>
      {p.rating ? <div style={{fontSize:12,color:'#6b7280'}}>★ {p.rating.toFixed(1)}</div> : null}
    </Link>
  )
}

export default function Popular(){
  const [rows,setRows]=useState([])
  const [loading,setLoading]=useState(true)

  useEffect(()=>{ (async()=>{
    setLoading(true)
    let list = []
    try{
      const r1 = await get('/products?popular=1')
      if(Array.isArray(r1?.data) && r1.data.length) list = r1.data
    }catch{}
    if(!list.length){
      try{
        const r2 = await get('/products')
        const all = Array.isArray(r2?.data) ? r2.data : []
        list = [...all].sort((a,b)=>Number(b.rating||0)-Number(a.rating||0)).slice(0,12)
      }catch{ list = [] }
    }
    setRows(list); setLoading(false)
  })() },[])

  return (
    <div>
      <h2>{t('popular')}</h2>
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
        <div className="card empty">인기 상품이 없습니다.</div>
      ) : (
        <div className="grid">
          {rows.map(p => <Card key={p.id} p={p} />)}
        </div>
      )}
    </div>
  )
}
