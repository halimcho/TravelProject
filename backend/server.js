import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import cartRoutes from './routes/carts.js'
import orderRoutes from './routes/orders.js'
import paymentRoutes from './routes/payments.js'
import adminRoutes from './routes/admin.js'
import sellerRoutes from './routes/seller.js'
import sellersPublic from './routes/sellers_public.js'
import infoRoutes from './routes/info.js'
import './db.js'

dotenv.config()

const app = express()
const origin = process.env.ORIGIN || 'http://localhost:5173'
const port = process.env.PORT || 5001

app.use(cors({ origin, credentials: true }))
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/products', productRoutes)
app.use('/carts', cartRoutes)
app.use('/orders', orderRoutes)
app.use('/payments', paymentRoutes)
app.use('/admin', adminRoutes)
app.use('/seller', sellerRoutes)
app.use('/sellers', sellersPublic)
app.use('/', infoRoutes)

app.get('/', (req, res) => res.json({ data: 'Voyage API' }))

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: { code: 'INTERNAL', message: err?.message || 'Internal Server Error' } })
})

app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: `${req.method} ${req.path} not found` } })
})

app.listen(port, () => {
  console.log(`Voyage API http://localhost:${port}`)
})
