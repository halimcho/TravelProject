import { useEffect, useState } from 'react'
import { get, patch, del } from '../api.js'
import { Link, useNavigate } from 'react-router-dom'
import { t } from '../i18n.js'

export default function Cart(){
  const [data,setData]=useState({items:[], total:0})
  const nav = useNavigate()

  async function load(){
    const r = await get('/carts')
    if(r.error){ nav('/login'); return }
    const items = r.data?.items||[]
    const total = items.reduce((s,i)=>s+i.unit_price*i.quantity,0)
    setData({items,total})
  }
  useEffect(()=>{ load() },[])

  async function minus(it){ await patch('/carts/items/'+it.id,{quantity:Math.max(1,it.quantity-1)}); window.dispatchEvent(new Event('cartchange')); load() }
  async function plus(it){ await patch('/carts/items/'+it.id,{quantity:it.quantity+1}); window.dispatchEvent(new Event('cartchange')); load() }
  async function remove(it){ await del('/carts/items/'+it.id); window.dispatchEvent(new Event('cartchange')); load() }
  function checkout(){ nav('/checkout') }

  return (
    <div className="cart-layout">
      <div>
        <h2>장바구니</h2>
        {data.items.length===0 ? (
          <div className="card">
            <div className="skeleton-lines">
              <div className="skel-line" />
              <div className="skel-line" />
              <div className="skel-line" />
            </div>
            <div style={{color:'#6b7280',fontSize:14,marginTop:8}}>{t('empty_cart')||'담긴 상품이 없습니다'}</div>
          </div>
        ) : (
          <div className="line-list">
            {data.items.map(it=>(
              <div key={it.id} className="line-item">
                <div className="info">
                  <div className="title">{it.title}</div>
                  <div className="meta">
                    수량 {it.quantity}
                    {(it.start_date || it.end_date) ? (
                      <> · 일정 {it.start_date || '—'} ~ {it.end_date || '—'}</>
                    ) : null}
                  </div>
                </div>
                <div className="actions">
                  <button className="btn secondary" onClick={()=>minus(it)}>-</button>
                  <button className="btn secondary" onClick={()=>plus(it)}>+</button>
                  <button className="btn secondary" onClick={()=>remove(it)}>{t('delete')||'삭제'}</button>
                  <div className="price">{(it.unit_price*it.quantity).toLocaleString()} 원</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="summary card sticky">
        <div className="sum-row"><span>{t('total')||'합계'}</span><b>{data.total.toLocaleString()} 원</b></div>
        <div className="divider soft" />
        <button className="btn" onClick={checkout} style={{alignSelf:'flex-end'}}>{t('pay')||'결제하기'}</button>
      </div>
    </div>
  )
}
