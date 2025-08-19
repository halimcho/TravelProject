import { useEffect, useState } from 'react'
import { get } from '../api.js'

export default function Profile(){
  const [orders,setOrders]=useState([])
  useEffect(()=>{ load() },[])
  async function load(){
    const res = await get('/orders')
    if(!res.error) setOrders(res.data||[])
  }
  return (
    <div>
      <h2>마이페이지</h2>
      {orders.length===0 ? <p>주문 내역이 없습니다</p> : null}
      {orders.map(o=>(
        <div key={o.id} style={{borderBottom:'1px solid #eee',padding:'8px 0'}}>
          <div>주문번호 {o.order_number}</div>
          <div>상태 {o.status}</div>
          <div>금액 {o.total_amount.toLocaleString()} 원</div>
        </div>
      ))}
    </div>
  )
}
