import { useNavigate } from 'react-router-dom'

export default function MainPage(){
  const nav = useNavigate()
  const imgs = [
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200',
    'https://images.unsplash.com/photo-1754993313857-d7e6370c24bf?q=80&w=1200',
    'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?q=80&w=1200',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200'
  ]
  return (
    <div>
      <div style={{marginBottom:18}}>
        <h1>여행을 시작하는 가장 간단한 방법</h1>
        <p style={{color:'#6b7280'}}>지역과 카테고리로 빠르게 찾고 바로 결제</p>
        <div style={{marginTop:18, marginBottom:22}}>
          <button className="btn" onClick={()=>nav('/products')}>지금 찾기</button>
        </div>
        <div className="hero-grid">
          {imgs.map((src,i)=>(
            <img key={i} className="hero-thumb" src={src} alt="" />
          ))}
        </div>
      </div>
    </div>
  )
}
