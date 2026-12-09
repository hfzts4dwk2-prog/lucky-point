PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_per_hour INTEGER NOT NULL,
  image TEXT,
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  station TEXT NOT NULL,
  hours INTEGER NOT NULL,
  total_price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'created',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id),
  FOREIGN KEY(product_id) REFERENCES products(id)
);

INSERT OR IGNORE INTO products (id, name, description, price_per_hour, image) VALUES
('umbrella', 'Зонт', 'Компактная защита от дождя на время прогулки.', 100, '☂️'),
('poncho', 'Дождевик-пончо', 'Лёгкий дождевик, который удобно взять с собой.', 120, '🌧️'),
('shoe-covers', 'Чехлы для обуви', 'Помогают защитить обувь от луж и грязи.', 80, '👟'),
('warmers', 'Грелки для рук', 'Дополнительное тепло в холодную погоду.', 60, '♨️');
