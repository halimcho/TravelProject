import { useState } from 'react'
import { post } from '../api.js'
import { useNavigate } from 'react-router-dom'
import PasswordField from '../components/PasswordField.jsx'

export default function ResetPassword(){
  const [email,setEmail]=useState('')
  const [code,setCode]=useState('')
  const [password,setPassword]=useState('')
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    const res = await post('/auth/reset',{email, token: code, password})
    if(res.error){ alert(res.error.message) } else {
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      window.dispatchEvent(new Event('authchange'))
      nav('/')
    }
  }

  return (
    <form onSubmit={submit} style={{maxWidth:400,margin:'40px auto'}}>
      <h2>비밀번호 재설정</h2>
      <div className="field">
        <label>이메일</label>
        <input className="input" placeholder="이메일" value={email} onChange={e=>setEmail(e.target.value)}/>
      </div>
      <div className="field">
        <label>재설정 코드</label>
        <input className="input" placeholder="발급받은 코드" value={code} onChange={e=>setCode(e.target.value)}/>
      </div>
      <div className="field">
        <label>새 비밀번호</label>
        <PasswordField value={password} onChange={e=>setPassword(e.target.value)} placeholder="새 비밀번호" autoComplete="new-password"/>
      </div>
      <button className="btn" type="submit">변경</button>
    </form>
  )
}
