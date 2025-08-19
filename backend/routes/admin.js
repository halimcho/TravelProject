import express from 'express'
import db from '../db.js'
import { authRequired, adminOnly } from '../middleware.js'

const r = express.Router()
r.use(authRequired, adminOnly)

r.get('/products', (req,res)=>{
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all()
  res.json({data:rows})
})
r.post('/products', (req,res)=>{
  const {title,description,region,category,price,stock} = req.body
  const info = db.prepare('INSERT INTO products(title,description,region,category,price,stock) VALUES (?,?,?,?,?,?)').run(title,description,region,category,price,stock||0)
  res.json({data:{id:info.lastInsertRowid}})
})
r.patch('/products/:id', (req,res)=>{
  const {title,description,region,category,price,stock} = req.body
  db.prepare('UPDATE products SET title=?,description=?,region=?,category=?,price=?,stock=? WHERE id=?').run(title,description,region,category,price,stock,req.params.id)
  res.json({data:'ok'})
})
r.delete('/products/:id', (req,res)=>{
  db.prepare('DELETE FROM products WHERE id=?').run(req.params.id)
  res.json({data:'ok'})
})

r.get('/orders', (req,res)=>{
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all()
  res.json({data:rows})
})

r.get('/users', (req,res)=>{
  const rows = db.prepare('SELECT id,email,name,role,created_at FROM users ORDER BY id DESC').all()
  res.json({data:rows})
})

export default r
