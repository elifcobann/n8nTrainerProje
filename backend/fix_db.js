const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'fitness_ai_db.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run("ALTER TABLE programs ADD COLUMN edited_image TEXT;", (err) => {
    if (err) {
      console.error(err.message);
    } else {
      console.log("Successfully added edited_image to fitness_ai_db.sqlite");
    }
  });
});

db.close();
