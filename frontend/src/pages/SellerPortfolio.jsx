import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { get } from '../api.js'

export default function SellerPortfolio(){
  const {sellerId} = useParams()
  const [data,setData]=useState(null)
  useEffect(()=>{ load() },[sellerId])
  async function load(){
    const r = await get('/sellers/'+sellerId)
    setData(r.data)
  }
  if(!data) return null
  return (
    <div>
      <div className="card" style={{marginBottom:16}}>
        <h2>{data.seller?.shop_name||data.user?.name}</h2>
        <div>{data.seller?.contact} {data.seller?.address ? '· '+data.seller.address : ''}</div>
        <p>{data.seller?.bio}</p>
      </div>
      <h3>판매 상품</h3>
      <div className="grid">
        {data.products.map(p=>(
          <div className="card" key={p.id}>
            <img className="thumb" src={p.images?.[0]||'https://picsum.photos/seed/fallback/1200/800'} />
            <h3>{p.title}</h3>
            <div>{p.region} · {p.category} · ★ {p.rating?.toFixed(1)}</div>
            <div className="price">{p.price.toLocaleString()} 원</div>
            <Link className="btn" to={`/products/${p.id}`}>자세히 보기</Link>
          </div>
        ))}
      </div>
    </div>
  )
}
