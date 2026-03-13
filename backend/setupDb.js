const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function setupDatabase() {
  try {
    const dbFile = process.env.DB_FILE || './database.sqlite';
    const dbPath = path.resolve(__dirname, dbFile);
    
    // Open the database
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    console.log(`Connected to SQLite database at ${dbPath}`);

    // Create 'users' table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Users table created or exists.");

    // Create 'programs' table
    await db.exec(`
      CREATE TABLE IF NOT EXISTS programs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        form_data TEXT NOT NULL,
        diet_plan TEXT NOT NULL,
        workout_plan TEXT NOT NULL,
        edited_image TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log("Programs table created or exists.");

    // Alter table to add edited_image if it doesn't exist (for existing databases)
    try {
        await db.exec(`ALTER TABLE programs ADD COLUMN edited_image TEXT;`);
        console.log("Added 'edited_image' column to existing programs table.");
    } catch (e) {
        // If it throws an error, the column likely already exists.
        console.log("'edited_image' column already exists or table is newly created.");
    }

    console.log("Database setup complete.");
    await db.close();
  } catch (err) {
    console.error("Error setting up database:", err);
  }
}

setupDatabase();
