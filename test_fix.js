const Database = require('better-sqlite3');
const path = require('path');

function autoFixSql(sql) {
    let fixed = sql;
    const priorityRegex = /"priority"|\bpriority\b/gi;
    if (priorityRegex.test(fixed)) {
        fixed = fixed.replace(priorityRegex, '"deliveryPriority"');
        if (fixed.includes('"sales_order_headers"') && !fixed.toLowerCase().includes("join")) {
            fixed = fixed.replace(/"sales_order_headers"/g, '"customer_sales_area_assignments"');
        } else if (fixed.toLowerCase().includes("sales_order_headers") && !fixed.toLowerCase().includes("join")) {
            fixed = fixed.replace(/sales_order_headers/gi, '"customer_sales_area_assignments"');
        }
    }
    return fixed;
}

const dbPath = path.join(process.cwd(), "data", "o2c.db");
const db = new Database(dbPath);

console.log('--- Values in customer_sales_area_assignments.deliveryPriority ---');
const values = db.prepare('SELECT DISTINCT "deliveryPriority" FROM "customer_sales_area_assignments"').all();
console.log(values);

const testQueries = [
    "SELECT * FROM \"sales_order_headers\" WHERE priority='High' LIMIT 50",
    "SELECT * FROM sales_order_headers WHERE priority = 'High' LIMIT 50",
];

testQueries.forEach(q => {
    console.log(`Original: ${q}`);
    const fixed = autoFixSql(q);
    console.log(`Fixed:    ${fixed}`);
    try {
        const results = db.prepare(fixed).all();
        console.log(`Success! Found ${results.length} rows.`);
    } catch (err) {
        console.error(`FAILED: ${err.message}`);
    }
    console.log('---');
});

db.close();
