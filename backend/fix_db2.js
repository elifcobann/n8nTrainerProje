const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.resolve(__dirname, 'fitness_ai_db.sqlite'));
db.run('ALTER TABLE programs ADD COLUMN raw_upload_path TEXT;', (err) => {
    if (err) console.error(err);
    else console.log("Added column");
});
db.close();
