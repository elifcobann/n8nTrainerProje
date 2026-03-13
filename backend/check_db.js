const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'fitness_ai_db.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.get("SELECT diet_plan, workout_plan FROM programs ORDER BY created_at DESC LIMIT 1;", (err, row) => {
    if (err) {
      console.error(err.message);
    }
    console.log("DIET PLAN:");
    console.log(row.diet_plan);
    console.log("\nWORKOUT PLAN:");
    console.log(row.workout_plan);
  });
});

db.close();
