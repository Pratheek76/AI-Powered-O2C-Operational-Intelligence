
const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'o2c.db');
const db = new Database(dbPath);

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
for (const table of tables) {
    const columns = db.prepare(`PRAGMA table_info("${table.name}")`).all();
    const matches = columns.filter(col => col.name.toLowerCase().includes('priority'));
    if (matches.length > 0) {
        process.stdout.write(`Table: ${table.name}\n`);
        matches.forEach(m => process.stdout.write(` - ${m.name}\n`));
    }
}
