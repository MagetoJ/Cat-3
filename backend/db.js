const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database path
const dbPath = path.join(__dirname, 'ml_database.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeTables();
  }
});

// Initialize tables
function initializeTables() {
  // Student predictions table
  db.run(`
    CREATE TABLE IF NOT EXISTS student_predictions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gpa REAL NOT NULL,
      attendance_rate REAL NOT NULL,
      parent_education INTEGER NOT NULL,
      income_level INTEGER NOT NULL,
      prediction INTEGER NOT NULL,
      probability REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Model metadata table
  db.run(`
    CREATE TABLE IF NOT EXISTS model_metadata (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      model_version TEXT NOT NULL,
      training_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      accuracy REAL,
      total_samples INTEGER,
      notes TEXT
    )
  `);
}

module.exports = db;