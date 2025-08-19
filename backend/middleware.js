import jwt from 'jsonwebtoken'

export function authRequired(req,res,next){
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if(!token) return res.status(401).json({error:{code:'UNAUTHORIZED',message:'No token'}})
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret')
    req.user = payload
    next()
  }catch(e){
    res.status(401).json({error:{code:'INVALID_TOKEN',message:'Invalid token'}})
  }
}

export function adminOnly(req,res,next){
  if(req.user && req.user.role === 'admin') return next()
  res.status(403).json({error:{code:'FORBIDDEN',message:'Forbidden'}})
}

export function sellerOnly(req,res,next){
  if(req.user && (req.user.role === 'seller' || req.user.role === 'admin')) return next()
  res.status(403).json({error:{code:'FORBIDDEN',message:'Seller only'}})
}
