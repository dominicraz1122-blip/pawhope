import mysql from "mysql2/promise";

const REQUIRED_DB_SETTINGS = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];

let pool;
let schemaReady;

/** Returns true when all required MySQL environment variables are present. */
export function isDatabaseConfigured() {
  return REQUIRED_DB_SETTINGS.every((name) => Boolean(process.env[name]));
}

export async function getDatabase() {
  if (!pool) {
    const missingSettings = REQUIRED_DB_SETTINGS.filter((name) => !process.env[name]);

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