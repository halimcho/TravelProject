import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../api.js'
import { t } from '../i18n.js'

export default function ProductList(){
  const [rows,setRows]=useState([])
  const [loading,setLoading]=useState(true)

  useEffect(()=>{ (async()=>{
    setLoading(true)
    const r = await get('/products')
    if(!r.error) setRows(r.data || [])
    setLoading(false)
  })() },[])

  function pickImage(p){
    // 백엔드 키가 어떤 이름이든 최대한 잡아준다
    return (
      (Array.isArray(p.images) && p.images[0]) ||
      p.image || p.thumbnail || p.thumb || p.img ||
      'https://placehold.co/600x400?text=No+Image'
    )
  }

  return (
    <div>
      <h2>{t('products')}</h2>

      {loading ? (
        <div className="card">
          <div className="skeleton-lines">
            <div className="skel-line" />
            <div className="skel-line" />
            <div className="skel-line" />
          </div>
        </div>
      ) : rows.length === 0 ? (
        <div className="card empty">{t('empty_cart') || '표시할 상품이 없습니다.'}</div>
      ) : (
        <div className="grid">
          {rows.map(p=>(
            <Link key={p.id} to={`/products/${p.id}`} className="product-card card">
              <img className="thumb" src={pickImage(p)} alt={p.title}/>
              <div className="pcard-body">
                <div className="pcard-title">{p.title}</div>
                <div className="pcard-meta">
                  <span className="price-sm">{p.price?.toLocaleString?.() || p.price} 원</span>
                  {p.rating ? <span className="dot">·</span> : null}
                  {p.rating ? <span>★ {Number(p.rating).toFixed(1)}</span> : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
