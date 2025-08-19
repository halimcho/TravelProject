import { useState, useMemo } from 'react'
import { post } from '../api.js'
import { useNavigate } from 'react-router-dom'
import PasswordField from '../components/PasswordField.jsx'

function validPhone(v){
  return /^[0-9+\-() ]{7,20}$/.test(v||'')
}

export default function Signup(){
  const [name,setName]=useState('')
  const [phone,setPhone]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [address,setAddress]=useState('')

  const [role,setRole]=useState('user')
  const [shopName,setShopName]=useState('')
  const [contact,setContact]=useState('')
  const [bio,setBio]=useState('')
  const [submitting,setSubmitting]=useState(false)
  const nav = useNavigate()

  const canSubmit = useMemo(()=>{
    if(!name || !phone || !email || !password || !address) return false
    if(!validPhone(phone)) return false
    if(role==='seller' && (!shopName || !contact)) return false
    return true
  },[name,phone,email,password,address,role,shopName,contact])

  async function submit(e){
    e.preventDefault()
    if(!canSubmit || submitting) return
    setSubmitting(true)
    const body = {email,password,name,role,phone,address,shop_name:shopName,contact,bio}
    const res = await post('/auth/signup', body)
    setSubmitting(false)
    if(res.error){ alert(res.error.message) } else {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      window.dispatchEvent(new Event('authchange'))
      nav(role==='seller'?'/seller':'/')
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card fadein">
        <div className="auth-header">
          <h2>회원가입</h2>
          <p className="auth-sub">필수 항목을 순서대로 입력하세요</p>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:12,margin:'4px 0 16px'}}>
          <div className="segmented">
            <button type="button" className={`seg ${role==='user'?'active':''}`} onClick={()=>setRole('user')}>일반 고객</button>
            <button type="button" className={`seg ${role==='seller'?'active':''}`} onClick={()=>setRole('seller')}>판매자</button>
          </div>
          <div style={{fontSize:13,color:'#6b7280'}}>{role==='seller'?'상품 등록과 포트폴리오 제공':'구매, 리뷰, 예약 관리'}</div>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="field">
            <label>이름 *</label>
            <input className="input" required placeholder="이름" value={name} onChange={e=>setName(e.target.value)} autoComplete="name" autoFocus/>
          </div>

          <div className="field">
            <label>전화번호 *</label>
            <input
              className="input"
              required
              inputMode="tel"
              placeholder="예: 010-1234-5678"
              value={phone}
              onChange={e=>setPhone(e.target.value)}
              pattern="[0-9+\-() ]{7,20}"
              title="숫자, -, (), 공백 사용 가능"
              autoComplete="tel"
            />
            {!validPhone(phone)&&phone ? <small style={{color:'#ef4444'}}>전화번호 형식을 확인하세요</small> : null}
          </div>

          <div className="field">
            <label>이메일 *</label>
            <input className="input" required type="email" placeholder="이메일" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>
          </div>

          <div className="field">
            <label>비밀번호 *</label>
            <PasswordField value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" required/>
          </div>

          <div className="field">
            <label>주소 *</label>
            <input className="input" required placeholder="예: 서울시 강남구" value={address} onChange={e=>setAddress(e.target.value)} autoComplete="street-address"/>
          </div>

          <div className="divider" />

          <div className="collapse" style={{maxHeight: role==='seller' ? 600 : 0}}>
            <h3 style={{margin:'0 0 8px'}}>판매자 정보</h3>
            <div className="form-row">
              <div className="field">
                <label>상점명 *</label>
                <input className="input" placeholder="상점명" value={shopName} onChange={e=>setShopName(e.target.value)} required={role==='seller'}/>
              </div>
              <div className="field">
                <label>연락처 *</label>
                <input className="input" placeholder="예: 010-0000-0000" value={contact} onChange={e=>setContact(e.target.value)} required={role==='seller'}/>
              </div>
            </div>
            <div className="field">
              <label>소개</label>
              <textarea className="input" placeholder="간단한 소개" rows={4} value={bio} onChange={e=>setBio(e.target.value)}/>
            </div>
          </div>

          <div style={{display:'flex',justifyContent:'flex-end',marginTop:16,gap:8}}>
            <button className="btn" disabled={!canSubmit || submitting} type="submit">{submitting?'처리중...':'가입'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
