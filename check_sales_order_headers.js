
const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'o2c.db');
const db = new Database(dbPath);

console.log('Columns for sales_order_headers:');
const cols = db.prepare("PRAGMA table_info('sales_order_headers')").all();
cols.forEach(c => console.log(` - ${c.name}`));
