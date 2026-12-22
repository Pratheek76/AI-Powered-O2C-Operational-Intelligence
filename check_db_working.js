const { runQuery } = require('./src/lib/db');
try {
    const data = runQuery("SELECT * FROM sales_order_headers LIMIT 1");
    console.log("DB connection OK:", data.length > 0);
} catch (e) {
    console.error("DB connection FAILED:", e.message);
}
