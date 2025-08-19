import { useEffect, useState } from 'react'
import { get, patch } from '../../api.js'
import PasswordField from '../../components/PasswordField.jsx'

export default function ProfileSecurity(){
  const [me,setMe]=useState(null)

  const [newEmail,setNewEmail]=useState('')
  const [curPwdForEmail,setCurPwdForEmail]=useState('')

  const [newPwd,setNewPwd]=useState('')
  const [newPwd2,setNewPwd2]=useState('')
  const [curPwdForPwd,setCurPwdForPwd]=useState('')

  useEffect(()=>{ (async()=>{
    const r = await get('/auth/me')
    if(!r.error){ setMe(r.data); setNewEmail(r.data?.email||'') }
  })() },[])

  async function saveEmail(e){
    e.preventDefault()
    const r = await patch('/auth/email',{email:newEmail, password:curPwdForEmail})
    if(r.error) alert(r.error.message); else { alert('이메일이 변경되었습니다.'); setCurPwdForEmail('') }
  }

  async function savePassword(e){
    e.preventDefault()
    if(newPwd!==newPwd2){ alert('새 비밀번호가 일치하지 않습니다.'); return }
    const r = await patch('/auth/password',{current_password:curPwdForPwd, new_password:newPwd})
    if(r.error) alert(r.error.message); else {
      alert('비밀번호가 변경되었습니다.')
      setNewPwd(''); setNewPwd2(''); setCurPwdForPwd('')
    }
  }

  return (
    <div className="grid-2">
      <form className="card" onSubmit={saveEmail}>
        <h3>이메일 변경</h3>
        <div className="field">
          <label>새 이메일</label>
          <input className="input" type="email" value={newEmail} onChange={e=>setNewEmail(e.target.value)} />
        </div>
        <div className="field">
          <label>현재 비밀번호</label>
          <PasswordField
            value={curPwdForEmail}
            onChange={e=>setCurPwdForEmail(e.target.value)}
            placeholder="현재 비밀번호"
            autoComplete="current-password"
          />
        </div>
        <button className="btn">저장</button>
      </form>

      <form className="card" onSubmit={savePassword}>
        <h3>비밀번호 변경</h3>
        <div className="field">
          <label>새 비밀번호</label>
          <PasswordField
            value={newPwd}
            onChange={e=>setNewPwd(e.target.value)}
            placeholder="새 비밀번호"
            autoComplete="new-password"
          />
        </div>
        <div className="field">
          <label>새 비밀번호 확인</label>
          <PasswordField
            value={newPwd2}
            onChange={e=>setNewPwd2(e.target.value)}
            placeholder="새 비밀번호 확인"
            autoComplete="new-password"
          />
        </div>
        <div className="field">
          <label>현재 비밀번호</label>
          <PasswordField
            value={curPwdForPwd}
            onChange={e=>setCurPwdForPwd(e.target.value)}
            placeholder="현재 비밀번호"
            autoComplete="current-password"
          />
        </div>
        <button className="btn">저장</button>
      </form>
    </div>
  )
}
