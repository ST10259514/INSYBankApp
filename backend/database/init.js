const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'payments.db');

/*
Backend Routes

Austin Davis. (2024, July 17). MERN Tutorial: Ep 4 - Backend Routes [Video]. YouTube. https://www.youtube.com/watch?v=OZ_YRWQxKCE

GeeksforGeeks. (2024, June 29). Express Routing in MERN Stack - GeeksforGeeks. https://www.geeksforgeeks.org/mern/express-routing-in-mern-stack/

have_you_met_neel. (2024, June 28). Setting Up Protected Routes in a MERN Stack Application. Medium. https://medium.com/@neelriteshyadav/setting-up-protected-routes-in-a-mern-stack-application-a51c37a53762
*/

// Create database connection
//For testing Purposes
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database tables
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create customers table
      db.run(`CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        id_number TEXT UNIQUE NOT NULL,
        account_number TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Create employees table
      db.run(`CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'employee',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Create transactions table
      db.run(`CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        currency TEXT NOT NULL,
        provider TEXT NOT NULL,
        payee_account TEXT NOT NULL,
        payee_name TEXT NOT NULL,
        swift_code TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        verified_by INTEGER,
        verified_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers (id),
        FOREIGN KEY (verified_by) REFERENCES employees (id)
      )`);

      // Create audit_log table for security tracking
      db.run(`CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_type TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Insert default employee for testing
      const defaultEmployeePassword = 'Admin123!';
      bcrypt.hash(defaultEmployeePassword, 12, (err, hash) => {
        if (err) {
          console.error('Error hashing password:', err);
          reject(err);
          return;
        }

        db.run(`INSERT OR IGNORE INTO employees (employee_id, full_name, email, password_hash, role) 
                VALUES (?, ?, ?, ?, ?)`,
          ['EMP001', 'Admin User', 'admin@bank.com', hash, 'admin'],
          function(err) {
            if (err) {
              console.error('Error inserting default employee:', err);
              reject(err);
            } else {
              console.log('Default employee created with ID:', this.lastID);
              resolve();
            }
          }
        );
      });
    });
  });
};

// Close database connection
const closeDatabase = () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
  });
};

module.exports = {
  db,
  initializeDatabase,
  closeDatabase
};
