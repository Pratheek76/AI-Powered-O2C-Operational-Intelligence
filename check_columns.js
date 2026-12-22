
const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.join(__dirname, 'data', 'o2c.db');
const db = new Database(dbPath);

function listColumns(tableName) {
    const cols = db.prepare(`PRAGMA table_info("${tableName}")`).all();
    console.log(`Table: ${tableName}`);
    cols.forEach(c => console.log(` - ${c.name} (${c.type})`));
}

listColumns('sales_order_headers');
listColumns('customer_sales_area_assignments');
