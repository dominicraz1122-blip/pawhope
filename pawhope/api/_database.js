import mysql from "mysql2/promise";

let pool;
let schemaReady;

export async function getDatabase() {
  if (!pool) {
    const requiredSettings = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
    const missingSettings = requiredSettings.filter((name) => !process.env[name]);

    if (missingSettings.length > 0) {
      throw new Error(`Missing database configuration: ${missingSettings.join(", ")}`);
    }

    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
      decimalNumbers: true,
    });

    schemaReady = pool.query(`
      CREATE TABLE IF NOT EXISTS donation_transactions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        reference_id VARCHAR(64) NOT NULL UNIQUE,
        payment_request_id VARCHAR(128) NULL,
        payment_id VARCHAR(128) NULL,
        donor_name VARCHAR(150) NOT NULL DEFAULT 'Anonymous',
        donor_email VARCHAR(254) NULL,
        amount DECIMAL(12, 2) NOT NULL,
        currency CHAR(3) NOT NULL DEFAULT 'PHP',
        status ENUM('PENDING', 'PAID', 'FAILED') NOT NULL DEFAULT 'PENDING',
        receipt_number VARCHAR(80) NULL UNIQUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        paid_at TIMESTAMP NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  }

  await schemaReady;
  return pool;
}