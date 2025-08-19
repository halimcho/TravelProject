import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom'
import MainPage from './pages/MainPage.jsx'
import ProductList from './pages/ProductList.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Admin from './pages/Admin.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import SellerDashboard from './pages/SellerDashboard.jsx'
import SellerPortfolio from './pages/SellerPortfolio.jsx'
import ProfileLayout from './pages/profile/ProfileLayout.jsx'
import ProfileOverview from './pages/profile/ProfileOverview.jsx'
import ProfileEdit from './pages/profile/ProfileEdit.jsx'
import ProfileSecurity from './pages/profile/ProfileSecurity.jsx'
import Notices from './pages/Notices.jsx'
import NoticeDetail from './pages/NoticeDetail.jsx'
import Support from './pages/Support.jsx'
import Deals from './pages/Deals.jsx'
import Popular from './pages/Popular.jsx'
import { useEffect, useRef, useState } from 'react'
import { get } from './api.js'
import { t, setLang, getLang } from './i18n.js'

function applyTheme(mode){
  const root = document.documentElement
  if(mode==='dark') root.classList.add('dark'); else root.classList.remove('dark')
  localStorage.setItem('theme', mode)
}
function Guard({children}){ return localStorage.getItem('token') ? children : <Navigate to="/login" replace /> }

function Sidebar({open,onClose}){
  return (
    <>
      <aside className={`sidebar ${open?'open':''}`}>
        <div className="side-top">
          <div className="side-head">{t('brand')}</div>
          <button className="side-close" aria-label="닫기" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
        <nav className="side-nav">
          <Link to="/" onClick={onClose}>{t('home')}</Link>
          <Link to="/products" onClick={onClose}>{t('products')}</Link>
          <Link to="/cart" onClick={onClose}>{t('cart')}</Link>
          <Link to="/profile" onClick={onClose}>{t('mypage')}</Link>
          <Link to="/seller" onClick={onClose}>{t('seller_center')}</Link>

          <div className="side-sec">{t('customer_support')}</div>
          <Link to="/notices" onClick={onClose}>{t('notices')}</Link>
          <Link to="/support" onClick={onClose}>{t('support')}</Link>

          <div className="side-sec">{t('recommend')}</div>
          <Link to="/deals" onClick={onClose}>{t('deals')}</Link>
          <Link to="/popular" onClick={onClose}>{t('popular')}</Link>
        </nav>
      </aside>
      <div className={`scrim ${open?'show':''}`} onClick={onClose}/>
    </>
  )
}

function Dock(){
  const [theme,setTheme]=useState(localStorage.getItem('theme')||'light')
  const [lang,setL]=useState(getLang())
  const [openTheme,setOpenTheme]=useState(false)
  const [openLang,setOpenLang]=useState(false)
  const themeRef = useRef(null)
  const langRef = useRef(null)
  useEffect(()=>{ applyTheme(theme) },[])
  useEffect(()=>{
    const onDoc = e=>{
      if(themeRef.current && !themeRef.current.contains(e.target)) setOpenTheme(false)
      if(langRef.current && !langRef.current.contains(e.target)) setOpenLang(false)
    }
    const onEsc = e=>{ if(e.key==='Escape'){ setOpenTheme(false); setOpenLang(false) } }
    const onLangChange = ()=>setL(getLang())
    document.addEventListener('click', onDoc)
    document.addEventListener('keydown', onEsc)
    window.addEventListener('langchange', onLangChange)
    return ()=>{ document.removeEventListener('click', onDoc); document.removeEventListener('keydown', onEsc); window.removeEventListener('langchange', onLangChange) }
  },[])
  const themeLabel = theme==='dark'?t('dark'):t('light')
  const langLabel = lang==='en'?t('english'):t('korean')
  function chooseTheme(v){ setTheme(v); applyTheme(v); setOpenTheme(false) }
  function chooseLang(v){ setLang(v); setL(v); setOpenLang(false) }
  return (
    <div className="dock">
      <div className="panel dd" ref={themeRef}>
        <div className="dock-label">{t('theme')}</div>
        <button className="dd-btn" onClick={()=>{ setOpenTheme(x=>!x); setOpenLang(false) }}>{themeLabel} ▼</button>
        {openTheme ? (
          <div className="dd-menu">
            <button className={`dd-item ${theme==='light'?'active':''}`} onClick={()=>chooseTheme('light')}>{t('light')}</button>
            <button className={`dd-item ${theme==='dark'?'active':''}`} onClick={()=>chooseTheme('dark')}>{t('dark')}</button>
          </div>
        ) : null}
      </div>
      <div className="panel dd" ref={langRef}>
        <div className="dock-label">{t('language')}</div>
        <button className="dd-btn" onClick={()=>{ setOpenLang(x=>!x); setOpenTheme(false) }}>{langLabel} ▼</button>
        {openLang ? (
          <div className="dd-menu">
            <button className={`dd-item ${lang==='ko'?'active':''}`} onClick={()=>chooseLang('ko')}>{t('korean')}</button>
            <button className={`dd-item ${lang==='en'?'active':''}`} onClick={()=>chooseLang('en')}>{t('english')}</button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function Nav({onToggle}){
  const [token,setToken]=useState(localStorage.getItem('token')||'')
  const [user,setUser]=useState(()=>{ try{return JSON.parse(localStorage.getItem('user')||'null')}catch{return null} })
  const [cartCount,setCartCount]=useState(0)
  const nav = useNavigate()
  async function refreshCart(){
    if(!localStorage.getItem('token')){ setCartCount(0); return }
    const res = await get('/carts')
    if(res && !res.error){ const cnt = (res.data?.items||[]).reduce((s,i)=>s+i.quantity,0); setCartCount(cnt) } else setCartCount(0)
  }
  function refreshAuth(){
    const tkn = localStorage.getItem('token')||''
    setToken(tkn)
    try{ setUser(JSON.parse(localStorage.getItem('user')||'null')) }catch{ setUser(null) }
  }
  useEffect(()=>{
    refreshAuth(); refreshCart()
    const h=()=>{ refreshAuth(); refreshCart() }
    window.addEventListener('authchange',h)
    window.addEventListener('cartchange',h)
    return ()=>{ window.removeEventListener('authchange',h); window.removeEventListener('cartchange',h) }
  },[])
  function logout(){
    localStorage.removeItem('token'); localStorage.removeItem('user')
    setToken(''); setUser(null); setCartCount(0)
    window.dispatchEvent(new Event('authchange')); window.dispatchEvent(new Event('cartchange'))
    nav('/')
  }
  const isLogged = !!token
  return (
    <div className="nav">
      <div className="rail-3" aria-label="메뉴 열기">
        <button className="rail-btn" onClick={onToggle} aria-label="메뉴 1 열기"><span/></button>
        <button className="rail-btn" onClick={onToggle} aria-label="메뉴 2 열기"><span/></button>
        <button className="rail-btn" onClick={onToggle} aria-label="메뉴 3 열기"><span/></button>
      </div>
      <Link to="/" className="brand">{t('brand')}</Link>
      <div className="spacer"/>
      {isLogged ? <Link to="/products">{t('products')}</Link> : null}
      {isLogged ? (
  <Link to="/cart" className="badge-link cart-nav-icon" aria-label={t('cart')}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 7H6"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="10" cy="20" r="1.6" fill="currentColor"/>
      <circle cx="18" cy="20" r="1.6" fill="currentColor"/>
    </svg>
    {cartCount>0 ? <span className="badge">{cartCount}</span> : null}
  </Link>
) : null}

      {user?.role==='seller' ? <Link to="/seller">{t('seller_center')}</Link> : null}
      {isLogged ? <Link to="/profile">{user?.name||t('mypage')}</Link> : <Link to="/login">{t('login')}</Link>}
      {user?.role==='admin' ? <Link to="/admin">{t('admin')}</Link> : null}
      {isLogged ? <button className="btn secondary" onClick={logout}>{t('logout')}</button> : null}
    </div>
  )
}

export default function App(){
  const [,forceRerender] = useState(0)
  useEffect(()=>{
    const onLang = ()=>{ document.title = t('brand'); forceRerender(v=>v+1) }
    onLang()
    window.addEventListener('langchange', onLang)
    return ()=>window.removeEventListener('langchange', onLang)
  },[])

  const [open,setOpen]=useState(false)
  function toggle(){ setOpen(v=>!v) }
  function close(){ setOpen(false) }
  return (
    <BrowserRouter>
      <Sidebar open={open} onClose={close}/>
      <div className={`shell ${open?'shrink':''}`}>
        <Nav onToggle={toggle}/>
        <div className="container">
          <Routes>
            <Route path="/" element={<MainPage/>}/>
            <Route path="/products" element={<Guard><ProductList/></Guard>}/>
            <Route path="/products/:id" element={<Guard><ProductDetail/></Guard>}/>
            <Route path="/cart" element={<Guard><Cart/></Guard>}/>
            <Route path="/checkout" element={<Guard><Checkout/></Guard>}/>
            <Route path="/profile" element={<Guard><ProfileLayout/></Guard>}>
              <Route index element={<ProfileOverview/>}/>
              <Route path="edit" element={<ProfileEdit/>}/>
              <Route path="security" element={<ProfileSecurity/>}/>
            </Route>
            <Route path="/admin" element={<Guard><Admin/></Guard>}/>
            <Route path="/seller" element={<Guard><SellerDashboard/></Guard>}/>
            <Route path="/shop/:sellerId" element={<SellerPortfolio/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/signup" element={<Signup/>}/>
            <Route path="/forgot" element={<ForgotPassword/>}/>
            <Route path="/reset" element={<ResetPassword/>}/>
            <Route path="/notices" element={<Notices/>}/>
            <Route path="/notices/:id" element={<NoticeDetail/>}/>
            <Route path="/support" element={<Support/>}/>
            <Route path="/deals" element={<Deals/>}/>
            <Route path="/popular" element={<Popular/>}/>
          </Routes>
        </div>
      </div>
      <Dock/>
    </BrowserRouter>
  )
}
