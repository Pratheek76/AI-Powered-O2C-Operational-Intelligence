const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, 'data', 'o2c.db'));
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log(JSON.stringify(tables, null, 2));

tables.forEach(table => {
    console.log(`\nTable: ${table.name}`);
    const cols = db.prepare(`PRAGMA table_info("${table.name}")`).all();
    console.log(cols.map(c => c.name).join(', '));
});
