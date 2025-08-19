import express from 'express'
import db from '../db.js'
import { authRequired } from '../middleware.js'
import crypto from 'crypto'

const r = express.Router()
r.use(authRequired)

r.post('/', (req,res)=>{
  const cart = db.prepare("SELECT * FROM carts WHERE user_id=? AND status='active'").get(req.user.id)
  if(!cart) return res.status(400).json({error:{code:'EMPTY_CART',message:'No active cart'}})
  const items = db.prepare('SELECT * FROM cart_items WHERE cart_id=?').all(cart.id)
  if(items.length===0) return res.status(400).json({error:{code:'EMPTY_CART',message:'No items'}})
  const total = items.reduce((s,i)=>s+i.quantity*i.unit_price,0)
const orderNumber = 'VOY-' + crypto.randomBytes(6).toString('hex').toUpperCase()
  const info = db.prepare('INSERT INTO orders(user_id,order_number,status,total_amount) VALUES (?,?,?,?)').run(req.user.id, orderNumber, 'pending', total)
  const oid = info.lastInsertRowid
  const istmt = db.prepare('INSERT INTO order_items(order_id,product_id,quantity,unit_price) VALUES (?,?,?,?)')
  for(const it of items){ istmt.run(oid, it.product_id, it.quantity, it.unit_price) }
  db.prepare("UPDATE carts SET status='ordered' WHERE id=?").run(cart.id)
  const pid = db.prepare('INSERT INTO payments(order_id,provider,transaction_id,amount,status) VALUES (?,?,?,?,?)').run(oid,'mock','',total,'ready').lastInsertRowid
  res.json({data:{order_id:oid, order_number:orderNumber, payment_id:pid, amount:total}})
})

r.get('/:id', (req,res)=>{
  const o = db.prepare('SELECT * FROM orders WHERE id=? AND user_id=?').get(req.params.id, req.user.id)
  if(!o) return res.status(404).json({error:{code:'NOT_FOUND',message:'Not found'}})
  const items = db.prepare('SELECT oi.*, p.title FROM order_items oi JOIN products p ON oi.product_id=p.id WHERE order_id=?').all(o.id)
  res.json({data:{order:o, items}})
})

r.get('/', (req,res)=>{
  const rows = db.prepare('SELECT * FROM orders WHERE user_id=? ORDER BY id DESC').all(req.user.id)
  res.json({data:rows})
})



export default r
