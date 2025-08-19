import { useState } from 'react'
import { post } from '../api.js'
import { t } from '../i18n.js'

export default function Support(){
  const [subject,setSubject]=useState('')
  const [message,setMessage]=useState('')
  const [email,setEmail]=useState('')
  async function submit(e){
    e.preventDefault()
    const r = await post('/support',{subject,message,email})
    if(r.error) alert(r.error.message); else { alert('OK'); setSubject(''); setMessage(''); setEmail('') }
  }
  return (
    <form className="card" onSubmit={submit} style={{maxWidth:640,margin:'0 auto'}}>
      <h2>{t('support')}</h2>
      <div className="field">
        <label>Subject</label>
        <input className="input" value={subject} onChange={e=>setSubject(e.target.value)} required/>
      </div>
      <div className="field">
        <label>Message</label>
        <textarea className="input" rows={6} value={message} onChange={e=>setMessage(e.target.value)} required/>
      </div>
      <div className="field">
        <label>{t('email')}</label>
        <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder={t('email')}/>
      </div>
      <button className="btn">{t('save')}</button>
    </form>
  )
}
