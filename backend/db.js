import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dbPath = path.join(__dirname, 'data.sqlite')
const db = new Database(dbPath)
db.pragma('journal_mode = WAL')

db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'user',
  phone TEXT,
  address TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sellers(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL,
  shop_name TEXT,
  contact TEXT,
  address TEXT,
  bio TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS products(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  region TEXT,
  category TEXT,
  price REAL NOT NULL,
  stock INTEGER DEFAULT 0,
  rating REAL DEFAULT 4.5,
  is_deal INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS product_images(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  url TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS carts(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cart_items(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cart_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS orders(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  order_number TEXT UNIQUE,
  status TEXT DEFAULT 'pending',
  total_amount REAL DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS order_items(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS payments(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  provider TEXT,
  transaction_id TEXT,
  amount REAL,
  status TEXT,
  paid_at TEXT
);
CREATE TABLE IF NOT EXISTS reviews(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  content TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS password_resets(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS notices(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS tickets(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  email TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'open',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`)

const cols = db.prepare(`PRAGMA table_info(products)`).all()
if (!cols.find(c=>c.name==='is_deal')) {
  db.exec(`ALTER TABLE products ADD COLUMN is_deal INTEGER DEFAULT 0`)
}

const hasUser = db.prepare('SELECT COUNT(*) c FROM users').get().c
if (!hasUser) {
  const hashAdmin = bcrypt.hashSync('Passw0rd!', 10)
  const hashUser = bcrypt.hashSync('Passw0rd!', 10)
  db.prepare('INSERT INTO users(email,password_hash,name,role,phone,address) VALUES (?,?,?,?,?,?)')
    .run('admin@voyage.dev', hashAdmin, '관리자', 'admin','010-0000-0000','서울')
  db.prepare('INSERT INTO users(email,password_hash,name,role,phone,address) VALUES (?,?,?,?,?,?)')
    .run('user@voyage.dev', hashUser, '사용자', 'user','010-1111-1111','서울')
}

const hasProducts = db.prepare('SELECT COUNT(*) c FROM products').get().c
if (!hasProducts) {
  const seedProducts = [
    ['제주 2박3일 패키지', '에메랄드 바다와 오름 트레킹', '국내', '패키지', 299000, 50, 4.7],
    ['부산 미식 투어', '해운대와 남포동 맛집 탐방', '국내', '자유', 159000, 30, 4.6],
    ['도쿄 자유여행 3일', '시부야와 스시 체험', '해외', '자유', 499000, 25, 4.5],
    ['다낭 올인클루시브', '비치 리조트 휴양', '해외', '패키지', 699000, 20, 4.8],
    ['파리 핵심 4일', '루브르와 세느강 크루즈', '해외', '패키지', 1299000, 15, 4.7],
    ['오사카 유니버설 스튜디오', 'USJ 1일 이용권 포함', '해외', '자유', 549000, 25, 4.6],
    ['하와이 오아후 5일', '와이키키 비치 리조트', '해외', '패키지', 2199000, 10, 4.9],
    ['태국 치앙마이 힐링', '코끼리 보호구역 체험', '해외', '자유', 799000, 18, 4.7],
    ['강원 평창 힐링', '대관령 트레킹과 온천', '국내', '자유', 189000, 40, 4.5],
    ['전주 한옥마을 1박2일', '한식 클래스 포함', '국내', '패키지', 169000, 35, 4.6],
    ['울릉도 일주', '해안 절경과 독도 뷰', '국내', '패키지', 459000, 12, 4.8],
    ['싱가포르 시티투어', '가든스바이더베이 야경', '해외', '자유', 999000, 22, 4.7]
  ]
  const pStmt = db.prepare('INSERT INTO products(title,description,region,category,price,stock,rating) VALUES (?,?,?,?,?,?,?)')
  const productIds = []
  for (const p of seedProducts) {
    const info = pStmt.run(...p)
    productIds.push(info.lastInsertRowid)
  }

  const imageUrls = [
    'https://images.unsplash.com/photo-1470317433437-719ba87da8bf?q=80&w=1200',
    'https://images.unsplash.com/photo-1549692520-acc6669e2f0c?q=80&w=1200',
    'https://images.unsplash.com/photo-1549693578-d683be217e58?q=80&w=1200',
    'https://images.unsplash.com/photo-1558980664-10eaaff36d03?q=80&w=1200',
    'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?q=80&w=1200',
    'https://images.unsplash.com/photo-1564623450583-c0e022bd2419?q=80&w=1200',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200',
    'https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=1200',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1200',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200',
    'https://images.unsplash.com/photo-1482192505345-5655af888cc4?q=80&w=1200',
    'https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?q=80&w=1200'
  ]
  const iStmt = db.prepare('INSERT INTO product_images(product_id,url) VALUES (?,?)')
  imageUrls.forEach((url, idx)=>{
    iStmt.run(productIds[idx], url)
  })

  const dealIds = [productIds[1], productIds[3], productIds[9]].filter(Boolean)
  if (dealIds.length) {
    const placeholders = dealIds.map(()=>'?').join(',')
    db.prepare(`UPDATE products SET is_deal=1 WHERE id IN (${placeholders})`).run(...dealIds)
  }
}

const hasNotices = db.prepare('SELECT COUNT(*) c FROM notices').get().c
if (!hasNotices) {
  const ins = db.prepare('INSERT INTO notices(title,content) VALUES (?,?)')
  ins.run('서비스 오픈 안내','여행을 떠나 서비스가 오픈했습니다. 편리한 예약을 즐겨보세요.')
  ins.run('점검 안내','이번 주말 02:00~03:00 시스템 점검이 있습니다.')
  ins.run('여름 성수기 특가','여름 특가 상품을 확인하세요!')
}

const cartCols = db.prepare(`PRAGMA table_info(cart_items)`).all()
if (!cartCols.find(c=>c.name==='start_date')) {
  db.exec(`ALTER TABLE cart_items ADD COLUMN start_date TEXT`)
}
if (!cartCols.find(c=>c.name==='end_date')) {
  db.exec(`ALTER TABLE cart_items ADD COLUMN end_date TEXT`)
}


export default db
