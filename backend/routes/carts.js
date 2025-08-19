import express from 'express'
import db from '../db.js'
import { authRequired } from '../middleware.js'

const r = express.Router()

function getOrCreateCart(userId){
  let c = db.prepare("SELECT * FROM carts WHERE user_id=? AND status='active'").get(userId)
  if(!c){
    const info = db.prepare("INSERT INTO carts(user_id,status) VALUES (?, 'active')").run(userId)
    c = db.prepare('SELECT * FROM carts WHERE id=?').get(info.lastInsertRowid)
  }
  return c
}

r.use(authRequired)

r.get('/', (req,res)=>{
  const c = getOrCreateCart(req.user.id)
  const items = db.prepare(`
    SELECT ci.id, ci.quantity, ci.unit_price, ci.start_date, ci.end_date,
           p.title, p.id as product_id
    FROM cart_items ci
    JOIN products p ON ci.product_id=p.id
    WHERE ci.cart_id=?`).all(c.id)
  const total = items.reduce((s,i)=>s+i.quantity*i.unit_price,0)
  res.json({data:{cart_id:c.id, items, total}})
})

r.post('/items', (req,res)=>{
  const {product_id, quantity, start_date, end_date} = req.body
  const p = db.prepare('SELECT * FROM products WHERE id=?').get(product_id)
  if(!p) return res.status(404).json({error:{code:'NOT_FOUND',message:'Not found'}})
  const c = getOrCreateCart(req.user.id)
  const existing = db.prepare('SELECT * FROM cart_items WHERE cart_id=? AND product_id=? AND IFNULL(start_date,"")=IFNULL(?, "") AND IFNULL(end_date,"")=IFNULL(?, "")')
    .get(c.id, product_id, start_date||'', end_date||'')
  if(existing){
    db.prepare('UPDATE cart_items SET quantity=? WHERE id=?').run(existing.quantity + (quantity||1), existing.id)
  }else{
    db.prepare('INSERT INTO cart_items(cart_id,product_id,quantity,unit_price,start_date,end_date) VALUES (?,?,?,?,?,?)')
      .run(c.id, product_id, quantity||1, p.price, start_date||null, end_date||null)
  }
  res.json({data:'ok'})
})

r.patch('/items/:id', (req,res)=>{
  const {quantity} = req.body
  db.prepare('UPDATE cart_items SET quantity=? WHERE id=?').run(quantity, req.params.id)
  res.json({data:'ok'})
})

r.delete('/items/:id', (req,res)=>{
  db.prepare('DELETE FROM cart_items WHERE id=?').run(req.params.id)
  res.json({data:'ok'})
})

export default r
