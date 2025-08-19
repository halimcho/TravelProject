import express from 'express'
import db from '../db.js'

const r = express.Router()

r.get('/:userId', (req,res)=>{
  const uid = Number(req.params.userId)
  const s = db.prepare('SELECT * FROM sellers WHERE user_id=?').get(uid)
  if(!s) return res.status(404).json({error:{code:'NOT_FOUND',message:'Seller not found'}})
  const u = db.prepare('SELECT id,name FROM users WHERE id=?').get(uid)
  const products = db.prepare('SELECT * FROM products WHERE seller_id=? ORDER BY id DESC').all(uid)
  const images = db.prepare('SELECT product_id,url FROM product_images').all()
  const map = {}
  for(const im of images){ if(!map[im.product_id]) map[im.product_id]=[]; map[im.product_id].push(im.url) }
  res.json({data:{user:u, seller:s, products: products.map(p=>({...p, images: map[p.id]||[]}))}})
})

export default r
