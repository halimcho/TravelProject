import express from 'express'
import db from '../db.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { authRequired } from '../middleware.js'

const r = express.Router()

r.post('/signup', (req,res)=>{
  const {email,password,name,role,phone,address,shop_name,contact,bio} = req.body
  const userRole = role === 'seller' ? 'seller' : 'user'
  if(!email||!password||!name||!phone||!address) return res.status(400).json({error:{code:'BAD_REQUEST',message:'필수 항목 누락'}})
  if(userRole==='seller' && (!shop_name || !contact)) return res.status(400).json({error:{code:'BAD_REQUEST',message:'판매자 필수 항목 누락'}})
  const exists = db.prepare('SELECT id FROM users WHERE email=?').get(email)
  if(exists) return res.status(409).json({error:{code:'DUPLICATE',message:'Email exists'}})
  const hash = bcrypt.hashSync(password,10)
  const info = db.prepare('INSERT INTO users(email,password_hash,name,role,phone,address) VALUES (?,?,?,?,?,?)').run(email,hash,name||'', userRole, phone, address)
  const uid = info.lastInsertRowid
  if(userRole==='seller'){
    db.prepare('INSERT INTO sellers(user_id,shop_name,contact,address,bio) VALUES (?,?,?,?,?)').run(uid, shop_name, contact, address, bio||'')
  }
  const user = db.prepare('SELECT id,email,name,role FROM users WHERE id=?').get(uid)
  const token = jwt.sign(user, process.env.JWT_SECRET || 'devsecret', {expiresIn:'7d'})
  res.json({data:{user, token}})
})

r.post('/login', (req,res)=>{
  const {email,password} = req.body
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(email)
  if(!u) return res.status(401).json({error:{code:'INVALID_CREDENTIALS',message:'Invalid'}})
  const ok = bcrypt.compareSync(password, u.password_hash)
  if(!ok) return res.status(401).json({error:{code:'INVALID_CREDENTIALS',message:'Invalid'}})
  const user = {id:u.id,email:u.email,name:u.name,role:u.role}
  const token = jwt.sign(user, process.env.JWT_SECRET || 'devsecret', {expiresIn:'7d'})
  res.json({data:{user, token}})
})

r.get('/profile', authRequired, (req,res)=>{
  const u = db.prepare('SELECT id,email,name,role,phone,address FROM users WHERE id=?').get(req.user.id)
  res.json({data:u})
})

r.patch('/profile', authRequired, (req,res)=>{
  const {name,phone,address} = req.body
  if(!name||!phone||!address) return res.status(400).json({error:{code:'BAD_REQUEST',message:'필수 항목 누락'}})
  db.prepare('UPDATE users SET name=?,phone=?,address=? WHERE id=?').run(name,phone,address,req.user.id)
  const u = db.prepare('SELECT id,email,name,role,phone,address FROM users WHERE id=?').get(req.user.id)
  res.json({data:u})
})

r.patch('/email', authRequired, (req,res)=>{
  const {current_password,new_email} = req.body
  if(!current_password||!new_email) return res.status(400).json({error:{code:'BAD_REQUEST',message:'필수 항목 누락'}})
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id)
  const ok = bcrypt.compareSync(current_password, u.password_hash)
  if(!ok) return res.status(401).json({error:{code:'INVALID_CREDENTIALS',message:'Invalid password'}})
  const exists = db.prepare('SELECT id FROM users WHERE email=?').get(new_email)
  if(exists) return res.status(409).json({error:{code:'DUPLICATE',message:'Email exists'}})
  db.prepare('UPDATE users SET email=? WHERE id=?').run(new_email, req.user.id)
  const user = {id:u.id,email:new_email,name:u.name,role:u.role}
  const token = jwt.sign(user, process.env.JWT_SECRET || 'devsecret', {expiresIn:'7d'})
  res.json({data:{user, token}})
})

r.patch('/password', authRequired, (req,res)=>{
  const {current_password,new_password} = req.body
  if(!current_password||!new_password) return res.status(400).json({error:{code:'BAD_REQUEST',message:'필수 항목 누락'}})
  const u = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id)
  const ok = bcrypt.compareSync(current_password, u.password_hash)
  if(!ok) return res.status(401).json({error:{code:'INVALID_CREDENTIALS',message:'Invalid password'}})
  const hash = bcrypt.hashSync(new_password,10)
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hash, req.user.id)
  res.json({data:'ok'})
})

r.post('/forgot', (req,res)=>{
  const {email} = req.body
  if(!email) return res.status(400).json({error:{code:'BAD_REQUEST',message:'Missing email'}})
  const u = db.prepare('SELECT id FROM users WHERE email=?').get(email)
  if(!u) return res.json({data:{sent:true}})
  const token = crypto.randomBytes(3).toString('hex').toUpperCase()
  const expires = new Date(Date.now()+15*60*1000).toISOString()
  db.prepare('INSERT INTO password_resets(user_id,token,expires_at,used) VALUES (?,?,?,0)').run(u.id, token, expires)
  res.json({data:{sent:true, token}})
})

r.post('/reset', (req,res)=>{
  const {email, token, password} = req.body
  if(!email||!token||!password) return res.status(400).json({error:{code:'BAD_REQUEST',message:'Missing fields'}})
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(email)
  if(!u) return res.status(404).json({error:{code:'NOT_FOUND',message:'User not found'}})
  const pr = db.prepare('SELECT * FROM password_resets WHERE user_id=? AND token=? AND used=0 ORDER BY id DESC').get(u.id, token)
  if(!pr) return res.status(400).json({error:{code:'INVALID_TOKEN',message:'Invalid or used token'}})
  if(new Date(pr.expires_at).getTime() < Date.now()) return res.status(400).json({error:{code:'EXPIRED',message:'Token expired'}})
  const hash = bcrypt.hashSync(password,10)
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hash, u.id)
  db.prepare('UPDATE password_resets SET used=1 WHERE id=?').run(pr.id)
  const user = {id:u.id,email:u.email,name:u.name,role:u.role}
  const tokenJwt = jwt.sign(user, process.env.JWT_SECRET || 'devsecret', {expiresIn:'7d'})
  res.json({data:{user, token: tokenJwt}})
})

export default r
