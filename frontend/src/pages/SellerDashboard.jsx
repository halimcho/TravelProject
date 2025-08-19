import { useEffect, useState } from 'react'
import { get, post, patch, del } from '../api.js'
import { Link } from 'react-router-dom'

export default function SellerDashboard(){
  const [profile,setProfile]=useState({user:null,seller:null})
  const [items,setItems]=useState([])
  const [f,setF]=useState({title:'',price:0,stock:0,region:'',category:'',description:''})

  async function load(){
    const s = await get('/seller/profile')
    if(s.error){ alert('판매자 권한이 필요합니다'); return }
    setProfile(s.data)
    const p = await get('/seller/products')
    setItems(p.data||[])
  }
  useEffect(()=>{ load() },[])

  async function saveProfile(e){
    e.preventDefault()
    const {seller} = profile
    const r = await patch('/seller/profile', {
      shop_name:seller?.shop_name||'',
      contact:seller?.contact||'',
      address:seller?.address||'',
      bio:seller?.bio||'',
      avatar_url:seller?.avatar_url||'',
      banner_url:seller?.banner_url||''
    })
    if(!r.error) load()
  }
  async function add(){
    const r = await post('/seller/products', f)
    if(!r.error){ setF({title:'',price:0,stock:0,region:'',category:'',description:''}); load() }
  }
  async function remove(id){
    await del('/seller/products/'+id); load()
  }

  return (
    <div>
      <h2>판매자 센터</h2>

      <div className="card">
        <h3>프로필</h3>
        <div className="row" style={{gap:12,flexWrap:'wrap'}}>
          <input className="input" placeholder="상점명" value={profile.seller?.shop_name||''} onChange={e=>setProfile({...profile, seller:{...profile.seller, shop_name:e.target.value}})}/>
          <input className="input" placeholder="연락처" value={profile.seller?.contact||''} onChange={e=>setProfile({...profile, seller:{...profile.seller, contact:e.target.value}})}/>
          <input className="input" placeholder="주소" value={profile.seller?.address||''} onChange={e=>setProfile({...profile, seller:{...profile.seller, address:e.target.value}})}/>
        </div>
        <textarea className="input" placeholder="소개" value={profile.seller?.bio||''} onChange={e=>setProfile({...profile, seller:{...profile.seller, bio:e.target.value}})}/>
        <div className="row" style={{gap:12}}>
          <button className="btn" onClick={saveProfile}>저장</button>
          {profile.user ? <Link className="btn secondary" to={`/shop/${profile.user.id}`}>내 포트폴리오 보기</Link> : null}
        </div>
      </div>

      <div className="card">
        <h3>상품 등록</h3>
        <div className="row" style={{flexWrap:'wrap',gap:12}}>
          <input className="input" placeholder="제목" value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
          <input className="input" type="number" placeholder="가격" value={f.price} onChange={e=>setF({...f,price:Number(e.target.value)})}/>
          <input className="input" type="number" placeholder="재고" value={f.stock} onChange={e=>setF({...f,stock:Number(e.target.value)})}/>
          <input className="input" placeholder="지역" value={f.region} onChange={e=>setF({...f,region:e.target.value})}/>
          <input className="input" placeholder="유형" value={f.category} onChange={e=>setF({...f,category:e.target.value})}/>
        </div>
        <textarea className="input" placeholder="설명" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
        <button className="btn" onClick={add}>등록</button>
      </div>

      <h3>내 상품</h3>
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
