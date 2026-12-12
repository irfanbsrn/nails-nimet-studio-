-- Cloudflare D1 (SQLite) Veritabanı Şeması

-- 1. Yönetici hesapları
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Müşteri bilgileri (KVKK uyumlu minimum veri)
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  loyalty_points INTEGER DEFAULT 0,
  notes TEXT,
  kvkk_consent INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Hizmetler ve fiyatlar
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL, -- 'Protez Tırnak', 'Nail Art', 'Manikür', 'Kalıcı Oje'
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL, -- TL cinsinden
  duration_minutes INTEGER NOT NULL,
  is_popular INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1
);

-- 4. Randevular
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  service_id INTEGER NOT NULL,
  appointment_date TEXT NOT NULL, -- YYYY-MM-DD
  start_time TEXT NOT NULL,       -- HH:MM
  end_time TEXT NOT NULL,         -- HH:MM
  status TEXT DEFAULT 'pending',  -- 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'
  total_price INTEGER NOT NULL,
  points_earned INTEGER DEFAULT 0,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (service_id) REFERENCES services(id)
);

-- 5. Rezerve edilen zaman dilimleri (Çakışmayı önlemek için UNIQUE kısıtı)
CREATE TABLE IF NOT EXISTS appointment_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  appointment_id INTEGER NOT NULL,
  slot_date TEXT NOT NULL, -- YYYY-MM-DD
  slot_time TEXT NOT NULL, -- HH:MM (30 dakikalık bloklar)
  UNIQUE(slot_date, slot_time),
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- 6. Çalışma saatleri (0=Pazar, 1=Pazartesi ... 6=Cumartesi)
CREATE TABLE IF NOT EXISTS working_hours (
  day_of_week INTEGER PRIMARY KEY,
  is_open INTEGER DEFAULT 1,
  open_time TEXT DEFAULT '09:30',
  close_time TEXT DEFAULT '19:30'
);

-- 7. Kapalı günler / Tatil günleri
CREATE TABLE IF NOT EXISTS blocked_dates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  blocked_date TEXT UNIQUE NOT NULL, -- YYYY-MM-DD
  reason TEXT
);

-- 8. Tırnak fotoğrafları galerisi
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 9. Kampanyalar
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  discount_text TEXT NOT NULL,
  valid_until TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 10. PWA bildirim abonelikleri
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_phone TEXT,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 11. İşletme ayarları
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
