import { useEffect, useState } from 'react'
import { get, post } from '../api.js'
import { useNavigate } from 'react-router-dom'

export default function Checkout(){
  const [items,setItems]=useState([])
  const [total,setTotal]=useState(0)
  const nav = useNavigate()
  useEffect(()=>{ load() },[])
  async function load(){
    const r = await get('/carts')
    if(r.error){ nav('/login'); return }
    const its = r.data?.items||[]
    setItems(its)
    setTotal(its.reduce((s,i)=>s+i.unit_price*i.quantity,0))
  }
  async function pay(){
    await post('/orders',{})
    nav('/profile')
  }
  return (
    <div className="cart-layout">
      <div>
        <h2>결제</h2>
        <div className="line-list">
          {items.length===0 ? (
            <div className="empty-pad">
              <div className="skel-line" />
              <div className="skel-line" />
              <div className="skel-line" />
            </div>
          ) : items.map(it=>(
            <div key={it.id} className="line-item">
              <div className="info">
                <div className="title">{it.title}</div>
                <div className="meta">
                  {it.start_date ? `출발 ${it.start_date}` : ''}
                  {it.depart_time ? ` ${it.depart_time}` : ''}
                  {it.end_date ? ` · 도착 ${it.end_date}` : ''}
                  {it.arrive_time ? ` ${it.arrive_time}` : ''}
                  {(!it.start_date && !it.end_date && !it.depart_time && !it.arrive_time) ? `수량 ${it.quantity}` : ` · 수량 ${it.quantity}`}
                </div>
              </div>
              <div className="price">{(it.unit_price*it.quantity).toLocaleString()} 원</div>
            </div>
          ))}
        </div>
      </div>
      <div className="summary card sticky">
        <div className="sum-row"><span>합계</span><b>{total.toLocaleString()} 원</b></div>
        <button className="btn" onClick={pay} disabled={items.length===0}>결제하기</button>
      </div>
    </div>
  )
}
