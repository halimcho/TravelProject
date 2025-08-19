import express from 'express'
import db from '../db.js'

const r = express.Router()

r.get('/', (req, res) => {
  const { q, region, category, deal } = req.query
  let sql = 'SELECT * FROM products'
  const cond = [], args = []
  if (q) { cond.push('(title LIKE ? OR description LIKE ?)'); args.push(`%${q}%`, `%${q}%`) }
  if (region) { cond.push('region=?'); args.push(region) }
  if (category) { cond.push('category=?'); args.push(category) }
  if (deal === '1' || deal === 'true') { cond.push('is_deal=1') }
  if (cond.length) sql += ' WHERE ' + cond.join(' AND ')
  sql += ' ORDER BY id DESC'

  const rows = db.prepare(sql).all(...args)
  const data = rows.map(p => ({
    id: p.id,
    title: p.title,
    price: p.price,
    rating: p.rating,
    region: p.region,
    category: p.category,
    thumb: db.prepare('SELECT url FROM product_images WHERE product_id=? LIMIT 1').get(p.id)?.url || null
  }))
  res.json({ data })
})

r.get('/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id)
  if (!p) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } })
  const images = db.prepare('SELECT url FROM product_images WHERE product_id=?').all(p.id).map(x => x.url)
  res.json({ data: { ...p, images } })
})

export default r
