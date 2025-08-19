import { useEffect, useState, useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { get, post } from '../api.js'
import { t } from '../i18n.js'

export default function ProductDetail(){
  const {id}=useParams()
  const [p,setP]=useState(null)
  const [qty,setQty]=useState(1)
  const [start,setStart]=useState('')
  const [end,setEnd]=useState('')

  const invalidRange = useMemo(()=>{
    if(!start || !end) return false
    return new Date(end) < new Date(start)
  },[start,end])

  useEffect(()=>{ load() },[id])
  async function load(){
    const res = await get('/products/'+id)
    setP(res.data)
  }
  async function add(){
    if(invalidRange){ alert('여행일정을 확인해 주세요.'); return }
    const body = { product_id: Number(id), quantity: Number(qty), start_date: start || null, end_date: end || null }
    const res = await post('/carts/items', body)
    if(res.error) alert(res.error.message)
    else{
      window.dispatchEvent(new Event('cartchange'))
      alert('장바구니에 담았습니다')
    }
  }

  if(!p) return null
  const img = (Array.isArray(p.images) && p.images[0]) || p.image || p.thumbnail || p.thumb || 'https://placehold.co/600x400?text=No+Image'

  return (
    <div>
      <h2>{p.title}</h2>
      <div className="row">
        <img src={img} className="detail-thumb" alt={p.title}/>
        <div>
          <div>{p.region} · {p.category} · 재고 {p.stock}</div>
          <div className="price">{p.price.toLocaleString()} 원</div>

          <div className="grid-2" style={{maxWidth:420, margin:'12px 0'}}>
            <div className="field">
              <label>출발일</label>
              <input className="input" type="date" value={start} onChange={e=>setStart(e.target.value)} />
            </div>
            <div className="field">
              <label>도착일</label>
              <input className="input" type="date" value={end} onChange={e=>setEnd(e.target.value)} />
            </div>
          </div>
          {invalidRange ? <div style={{color:'#ef4444',fontSize:13,marginTop:-6}}>도착일이 출발일보다 빠를 수 없습니다.</div> : null}

          <div className="field">
            <label>{t('quantity')||'수량'}</label>
            <input className="input" type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)}/>
          </div>
          <button className="btn" onClick={add}>{t('add_to_cart')||'장바구니 담기'}</button>
        </div>
      </div>

      <h3>상세 설명</h3>
      <p>{p.description}</p>
    </div>
  )
}
