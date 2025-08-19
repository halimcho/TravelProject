import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { get } from '../../api.js'
import { t } from '../../i18n.js'

export default function ProfileLayout(){
  const [me, setMe] = useState(()=>{
    try{
      return JSON.parse(localStorage.getItem('user')||'null')
    }catch{ return null }
  })

  useEffect(()=>{ (async()=>{
    const r = await get('/auth/me')
    if(!r.error && r.data){
      setMe(r.data)
      localStorage.setItem('user', JSON.stringify(r.data))
      window.dispatchEvent(new Event('authchange'))
    }
  })() },[])

  const initialLetter = (me?.name?.[0] || me?.email?.[0] || 'U').toUpperCase()

  return (
    <div className="profile-layout">
      <aside className="side">
        <div className="me">
          <div className="avatar">{initialLetter}</div>
          <div className="meta">
            <div className="name">{me?.name || ''}</div>
            <div className="email">{me?.email || ''}</div>
          </div>
        </div>

        <nav className="menu">
          <NavLink end to="/profile" className={({isActive})=>isActive?'active':''}>
            {t('profile_overview')}
          </NavLink>
          <NavLink to="edit" className={({isActive})=>isActive?'active':''}>
            {t('profile_edit')}
          </NavLink>
          <NavLink to="security" className={({isActive})=>isActive?'active':''}>
            {t('profile_security')}
          </NavLink>
        </nav>
      </aside>

      <div className="content">
        <Outlet context={{ me, setMe }} />
      </div>
    </div>
  )
}
