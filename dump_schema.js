
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const dbPath = path.join(__dirname, 'data', 'o2c.db');
const db = new Database(dbPath);

let output = '';
function listColumns(tableName) {
    const cols = db.prepare(`PRAGMA table_info("${tableName}")`).all();
    output += `Table: ${tableName}\n`;
    cols.forEach(c => output += ` - ${c.name} (${c.type})\n`);
}

listColumns('sales_order_headers');
listColumns('customer_sales_area_assignments');
fs.writeFileSync('schema_output.txt', output);
