import { useState } from 'react'
import { post } from '../api.js'
import { useNavigate } from 'react-router-dom'

export default function ForgotPassword(){
  const [email,setEmail]=useState('')
  const [issuedToken,setIssuedToken]=useState('')
  const nav = useNavigate()
  async function submit(e){
    e.preventDefault()
    const res = await post('/auth/forgot',{email})
    if(res.error){ alert(res.error.message) } else {
      setIssuedToken(res.data?.token||'')
      if(res.data?.token) alert('재설정 코드가 발급되었습니다: '+res.data.token)
    }
  }
  function gotoReset(){
    nav('/reset')
  }
  return (
    <form onSubmit={submit} style={{maxWidth:400,margin:'40px auto'}}>
      <h2>비밀번호 찾기</h2>
      <div className="field">
        <label>이메일</label>
        <input className="input" placeholder="이메일" value={email} onChange={e=>setEmail(e.target.value)}/>
      </div>
      <button className="btn" type="submit">재설정 코드 받기</button>
      {issuedToken? <div style={{marginTop:12}}>발급 코드: {issuedToken}</div> : null}
      <div style={{marginTop:12}}>
        <button type="button" className="btn secondary" onClick={gotoReset}>재설정 페이지 이동</button>
      </div>
    </form>
  )
}
