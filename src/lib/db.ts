import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = path.resolve(process.cwd(), 'database.sqlite');
export const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'employee')) NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    department TEXT
  );

  CREATE TABLE IF NOT EXISTS payslips (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    month INTEGER NOT NULL,
    year INTEGER NOT NULL,
    base_salary REAL DEFAULT 0,
    ot_pay REAL DEFAULT 0,
    bonus REAL DEFAULT 0,
    allowance REAL DEFAULT 0,
    tax_deduction REAL DEFAULT 0,
    social_security REAL DEFAULT 0,
    other_deductions REAL DEFAULT 0,
    net_salary REAL NOT NULL,
    payment_date TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed default users if none exist
const userCount = (db.prepare('SELECT count(*) as count FROM users').get() as any).count;

if (userCount === 0) {
  const adminHash = bcrypt.hashSync('admin123', 10);
  const employeeHash = bcrypt.hashSync('employee123', 10);

  db.prepare('INSERT INTO users (id, username, password_hash, role, email, name, department) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run('admin-001', 'admin', adminHash, 'admin', 'admin@example.com', 'System Administrator', 'IT');

  db.prepare('INSERT INTO users (id, username, password_hash, role, email, name, department) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run('emp-001', 'employee', employeeHash, 'employee', 'employee@example.com', 'John Employee', 'Sales');

  console.log('Database seeded with default credentials.');
}
