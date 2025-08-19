import express from 'express'
import db from '../db.js'

const r = express.Router()

r.get('/notices', (req, res, next) => {
  try {
    const rows = db.prepare(
      'SELECT id, title, content, created_at FROM notices ORDER BY id DESC'
    ).all()

    const data = rows.map(n => {
      const txt = n.content || ''
      const short = txt.slice(0, 140)
      return {
        id: n.id,
        title: n.title,
        excerpt: short + (txt.length > 140 ? '…' : ''),
        created_at: n.created_at
      }
    })

    res.json({ data })
  } catch (err) {
    next(err)
  }
})

r.get('/notices/seed', (req, res, next) => {
  try {
    const c = db.prepare('SELECT COUNT(*) c FROM notices').get().c
    if (c > 0) return res.json({ data: { seeded: false, count: c } })

    const ins = db.prepare('INSERT INTO notices(title,content) VALUES (?,?)')
    ins.run('서비스 오픈 안내', '여행을 떠나 서비스가 오픈했습니다. 편리한 예약을 즐겨보세요.')
    ins.run('점검 안내', '이번 주말 02:00~03:00 시스템 점검이 있습니다.')
    ins.run('여름 성수기 특가', '여름 특가 상품을 확인하세요!')

    const after = db.prepare('SELECT COUNT(*) c FROM notices').get().c
    res.json({ data: { seeded: true, count: after } })
  } catch (err) {
    next(err)
  }
})

r.get('/notices/:id', (req, res, next) => {
  try {
    const row = db.prepare(
      'SELECT id, title, content, created_at FROM notices WHERE id=?'
    ).get(req.params.id)
    if (!row) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'not found' } })
    res.json({ data: row })
  } catch (err) {
    next(err)
  }
})

r.post('/support', (req, res, next) => {
  try {
    const { subject, message, email } = req.body || {}
    if (!subject || !message) {
      return res.status(400).json({ error: { code: 'BAD_REQUEST', message: '필수 항목' } })
    }
    let uid = null
    try { if (req.user) uid = req.user.id } catch {}
    const info = db.prepare(
      'INSERT INTO tickets(user_id,email,subject,message,status) VALUES (?,?,?,?,?)'
    ).run(uid, email || null, subject, message, 'open')
    res.json({ data: { id: info.lastInsertRowid } })
  } catch (err) {
    next(err)
  }
})

export default r
