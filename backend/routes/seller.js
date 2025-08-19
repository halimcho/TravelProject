import express from 'express'
import db from '../db.js'
import { authRequired, sellerOnly } from '../middleware.js'

const r = express.Router()
r.use(authRequired, sellerOnly)

r.get('/profile', (req,res)=>{
  const s = db.prepare('SELECT * FROM sellers WHERE user_id=?').get(req.user.id)
  const u = db.prepare('SELECT id,email,name,role FROM users WHERE id=?').get(req.user.id)
  res.json({data:{user:u, seller:s}})
})

r.patch('/profile', (req,res)=>{
  const {shop_name,contact,bio,avatar_url,banner_url} = req.body
  const has = db.prepare('SELECT id FROM sellers WHERE user_id=?').get(req.user.id)
  if(!has) db.prepare('INSERT INTO sellers(user_id,shop_name,contact,bio,avatar_url,banner_url) VALUES (?,?,?,?,?,?)').run(req.user.id,'','','','','')
  db.prepare('UPDATE sellers SET shop_name=?,contact=?,bio=?,avatar_url=?,banner_url=? WHERE user_id=?')
    .run(shop_name||'',contact||'',bio||'',avatar_url||'',banner_url||'', req.user.id)
  res.json({data:'ok'})
})

r.get('/products', (req,res)=>{
  const rows = db.prepare('SELECT * FROM products WHERE seller_id=? ORDER BY id DESC').all(req.user.id)
  res.json({data:rows})
})

r.post('/products', (req,res)=>{
  const {title,description,region,category,price,stock} = req.body
  if(!title||!price) return res.status(400).json({error:{code:'BAD_REQUEST',message:'Missing fields'}})
  const info = db.prepare('INSERT INTO products(title,description,region,category,price,stock,seller_id) VALUES (?,?,?,?,?,?,?)')
    .run(title,description||'',region||'',category||'',Number(price),Number(stock||0), req.user.id)
  res.json({data:{id:info.lastInsertRowid}})
})

r.patch('/products/:id', (req,res)=>{
  const p = db.prepare('SELECT seller_id FROM products WHERE id=?').get(req.params.id)
  if(!p) return res.status(404).json({error:{code:'NOT_FOUND',message:'Not found'}})
  if(p.seller_id!==req.user.id && req.user.role!=='admin') return res.status(403).json({error:{code:'FORBIDDEN',message:'Forbidden'}})
  const {title,description,region,category,price,stock} = req.body
  db.prepare('UPDATE products SET title=?,description=?,region=?,category=?,price=?,stock=? WHERE id=?')
    .run(title,description,region,category,Number(price),Number(stock),req.params.id)
  res.json({data:'ok'})
})

r.delete('/products/:id', (req,res)=>{
  const p = db.prepare('SELECT seller_id FROM products WHERE id=?').get(req.params.id)
  if(!p) return res.status(404).json({error:{code:'NOT_FOUND',message:'Not found'}})
  if(p.seller_id!==req.user.id && req.user.role!=='admin') return res.status(403).json({error:{code:'FORBIDDEN',message:'Forbidden'}})
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id)
  res.json({data:'ok'})
})

export default r
