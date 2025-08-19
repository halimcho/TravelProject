import { useState } from 'react'
import { post } from '../api.js'
import { useNavigate, Link } from 'react-router-dom'
import PasswordField from '../components/PasswordField.jsx'

export default function Login(){
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    const res = await post('/auth/login',{email,password})
    if(res.error){ alert(res.error.message) } else {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      window.dispatchEvent(new Event('authchange'))
      nav('/')
    }
  }

  return (
    <form onSubmit={submit} style={{maxWidth:400,margin:'40px auto'}}>
      <h2>로그인</h2>
      <div className="field">
        <label>이메일</label>
        <input className="input" placeholder="이메일" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email"/>
      </div>
      <div className="field">
        <label>비밀번호</label>
        <PasswordField value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password"/>
      </div>
      <button className="btn" type="submit">로그인</button>
      <div style={{marginTop:12,display:'flex',gap:12}}>
        <Link to="/signup">회원가입</Link>
        <Link to="/forgot">비밀번호 찾기</Link>
      </div>
    </form>
  )
}
