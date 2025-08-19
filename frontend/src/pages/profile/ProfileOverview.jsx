import { useOutletContext } from 'react-router-dom'
import { t } from '../../i18n.js'

export default function ProfileOverview(){
  const { me } = useOutletContext() || {}

  const fallback = (()=>{ try{ return JSON.parse(localStorage.getItem('user')||'null') }catch{ return null } })()
  const data = me || fallback

  return (
    <div className="card">
      <h3>{t('profile')}</h3>

      {!data ? (
        <div className="skeleton-lines">
          <div className="skel-line" /><div className="skel-line" /><div className="skel-line" />
        </div>
      ) : (
        <>
          <div className="kv"><span>{t('name')}</span><b>{data.name || '-'}</b></div>
          <div className="kv"><span>{t('email')}</span><b>{data.email || '-'}</b></div>
          <div className="kv"><span>{t('phone')}</span><b>{data.phone || '-'}</b></div>
          <div className="kv"><span>{t('address')}</span><b>{data.address || '-'}</b></div>
        </>
      )}
    </div>
  )
}
