import express from 'express'
import db from '../db.js'
import { authRequired } from '../middleware.js'

const r = express.Router()
r.use(authRequired)

r.post('/confirm', (req,res)=>{
  const {order_id} = req.body
  const o = db.prepare('SELECT * FROM orders WHERE id=? AND user_id=?').get(order_id, req.user.id)
  if(!o) return res.status(404).json({error:{code:'NOT_FOUND',message:'Not found'}})
  db.prepare("UPDATE payments SET status='paid', transaction_id='MOCK-OK', paid_at=CURRENT_TIMESTAMP WHERE order_id=?").run(order_id)
  db.prepare("UPDATE orders SET status='paid' WHERE id=?").run(order_id)
  const items = db.prepare('SELECT * FROM order_items WHERE order_id=?').all(order_id)
  for(const it of items){
    db.prepare('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?').run(it.quantity, it.product_id, it.quantity)
  }
  res.json({data:'ok'})
})

export default r
