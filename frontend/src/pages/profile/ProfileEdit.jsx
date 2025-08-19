import { useEffect, useState } from 'react'
import { get, patch } from '../../api.js'
import { t } from '../../i18n.js'

export default function ProfileEdit(){
  const [name,setName]=useState('')
  const [phone,setPhone]=useState('')
  const [address,setAddress]=useState('')
  const [saving,setSaving]=useState(false)

  useEffect(()=>{ (async()=>{
    const r = await get('/auth/me')
    if(!r.error){
      setName(r.data?.name||'')
      setPhone(r.data?.phone||'')
      setAddress(r.data?.address||'')
    }
  })() },[])

  async function save(e){
    e.preventDefault()
    if(saving) return
    setSaving(true)
    const r = await patch('/auth/profile',{name,phone,address})
    setSaving(false)
    if(r.error) alert(r.error.message)
    else alert(t('change_email_success').replace('이메일','프로필')) 
  }

  return (
    <form className="card" onSubmit={save}>
      <h3>{t('edit_profile')}</h3>
      <div className="field">
        <label>{t('name')}</label>
        <input className="input" value={name} onChange={e=>setName(e.target.value)} />
      </div>
      <div className="field">
        <label>{t('phone')}</label>
        <input className="input" value={phone} onChange={e=>setPhone(e.target.value)} />
      </div>
      <div className="field">
        <label>{t('address')}</label>
        <input className="input" value={address} onChange={e=>setAddress(e.target.value)} />
      </div>
      <button className="btn" disabled={saving}>{t('save')}</button>
    </form>
  )
}
 