require('dotenv').config()
const mysql = require('mysql2/promise')
const bcrypt = require('bcryptjs')

async function main() {
  const database = process.env.DB_NAME || 'eco_share_uas'
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  })

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await connection.query(`USE \`${database}\``)

  await connection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('pemilik', 'penyewa') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;

    CREATE TABLE IF NOT EXISTS items (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      owner_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(150) NOT NULL,
      description TEXT NULL,
      stock INT UNSIGNED NOT NULL DEFAULT 0,
      price_per_day DECIMAL(14,2) NOT NULL,
      image_url VARCHAR(500) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_items_owner FOREIGN KEY (owner_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
      INDEX idx_items_owner (owner_id),
      INDEX idx_items_active_stock (is_active, stock)
    ) ENGINE=InnoDB;

    CREATE TABLE IF NOT EXISTS rentals (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      item_id BIGINT UNSIGNED NOT NULL,
      total_days INT UNSIGNED NOT NULL,
      total_price DECIMAL(14,2) NOT NULL,
      purpose VARCHAR(500) NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status ENUM('pending', 'approved', 'rejected', 'returned', 'cancelled') NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_rentals_user FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
      CONSTRAINT fk_rentals_item FOREIGN KEY (item_id) REFERENCES items(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
      INDEX idx_rentals_user (user_id),
      INDEX idx_rentals_item_status (item_id, status)
    ) ENGINE=InnoDB;

    CREATE TABLE IF NOT EXISTS rental_histories (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      rental_id BIGINT UNSIGNED NOT NULL,
      status VARCHAR(30) NOT NULL,
      description VARCHAR(500) NOT NULL,
      changed_by BIGINT UNSIGNED NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_history_rental FOREIGN KEY (rental_id) REFERENCES rentals(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
      CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE SET NULL,
      INDEX idx_history_rental (rental_id)
    ) ENGINE=InnoDB;
  `)

  const demoPassword = await bcrypt.hash('password123', 10)
  await connection.query(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, 'pemilik')
     ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role)`,
    ['Pemilik Demo', 'pemilik@ecoshare.test', demoPassword],
  )
  await connection.query(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, 'penyewa')
     ON DUPLICATE KEY UPDATE name = VALUES(name), role = VALUES(role)`,
    ['Penyewa Demo', 'penyewa@ecoshare.test', demoPassword],
  )

  const [[owner]] = await connection.query('SELECT id FROM users WHERE email = ?', ['pemilik@ecoshare.test'])
  const [[count]] = await connection.query('SELECT COUNT(*) AS total FROM items WHERE owner_id = ?', [owner.id])

  if (Number(count.total) === 0) {
    await connection.query(
      `INSERT INTO items (owner_id, name, description, stock, price_per_day, image_url) VALUES
       (?, 'Kamera DSLR', 'Kamera untuk dokumentasi kegiatan dan produksi konten.', 3, 75000, NULL),
       (?, 'Tenda Camping 4 Orang', 'Tenda tahan air untuk kegiatan luar ruangan.', 5, 50000, NULL),
       (?, 'Proyektor Portable', 'Proyektor ringkas untuk presentasi dan acara kecil.', 2, 100000, NULL),
       (?, 'Bor Listrik', 'Bor listrik serbaguna untuk pekerjaan rumah dan proyek kecil.', 4, 40000, NULL)`,
      [owner.id, owner.id, owner.id, owner.id],
    )
  }

  await connection.end()
  console.log(`Database ${database} berhasil disiapkan.`)
  console.log('Akun demo:')
  console.log('Pemilik : pemilik@ecoshare.test / password123')
  console.log('Penyewa : penyewa@ecoshare.test / password123')
}

main().catch((error) => {
  console.error('Setup database gagal:', error.message)
  process.exit(1)
})
