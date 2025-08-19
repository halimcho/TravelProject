import { useEffect, useState } from 'react'
import { get, post, patch, del } from '../api.js'

export default function Admin(){
  const [items,setItems]=useState([])
  const [form,setForm]=useState({title:'',description:'',region:'국내',category:'패키지',price:0,stock:0})
  async function load(){
    const res = await get('/admin/products')
    if(res.error){ alert('관리자 권한 필요'); return }
    setItems(res.data||[])
  }
  useEffect(()=>{ load() },[])
  async function add(){
    const r = await post('/admin/products', form)
    if(!r.error) load()
  }
  async function remove(id){
    await del('/admin/products/'+id); load()
  }
  return (
    <div>
      <h2>관리자</h2>
      <div className="row">
        <input className="input" placeholder="제목" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
        <input className="input" placeholder="가격" type="number" value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})}/>
        <input className="input" placeholder="재고" type="number" value={form.stock} onChange={e=>setForm({...form,stock:Number(e.target.value)})}/>
        <button className="btn" onClick={add}>추가</button>
      </div>
      <div className="grid">
        {items.map(p=>(
          <div className="card" key={p.id}>
            <h3>{p.title}</h3>
            <div>{p.region} · {p.category}</div>
            <div className="price">{p.price.toLocaleString()} 원</div>
            <div>재고 {p.stock}</div>
            <button className="btn secondary" onClick={()=>remove(p.id)}>삭제</button>
          </div>
        ))}
      </div>
    </div>
  )
}
