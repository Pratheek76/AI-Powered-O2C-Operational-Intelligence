const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

async function readJsonlFile(filePath) {
  const rows = [];
  const rl = readline.createInterface({ input: fs.createReadStream(filePath) });
  for await (const line of rl) {
    const trimmed = line.trim();
    if (trimmed) {
      try { rows.push(JSON.parse(trimmed)); } catch (e) { /* skip bad lines */ }
    }
  }
  return rows;
}

function inferSqliteType(value) {
  if (value === null || value === undefined) return 'TEXT';
  if (typeof value === 'number') return Number.isInteger(value) ? 'INTEGER' : 'REAL';
  if (typeof value === 'boolean') return 'INTEGER';
  return 'TEXT';
}

async function initDb() {
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  const dbPath = path.join(dataDir, 'o2c.db');
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('Deleted existing database.');
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  const sourceDir = path.join(__dirname, '..', '..', 'sap-order-to-cash-dataset', 'sap-o2c-data');
  if (!fs.existsSync(sourceDir)) {
    console.error('❌ Source data directory not found:', sourceDir);
    console.log('Please ensure the sap-order-to-cash-dataset folder is present next to graph-query-app.');
    process.exit(1);
  }

  const dirs = fs.readdirSync(sourceDir).filter(f => fs.statSync(path.join(sourceDir, f)).isDirectory());

  for (const dir of dirs) {
    const tableName = dir.replace(/[^a-zA-Z0-9_]/g, '_');
    const dirPath = path.join(sourceDir, dir);
    const jsonlFiles = fs.readdirSync(dirPath).filter(f => f.endsWith('.jsonl'));

    if (jsonlFiles.length === 0) {
      console.warn(`⚠️  No .jsonl files found in ${dir}, skipping.`);
      continue;
    }

    console.log(`Loading table: ${tableName}...`);
    let allRows = [];
    for (const file of jsonlFiles) {
      const rows = await readJsonlFile(path.join(dirPath, file));
      allRows = allRows.concat(rows);
    }

    if (allRows.length === 0) {
      console.warn(`⚠️  No rows found in ${dir}, skipping.`);
      continue;
    }

    // Infer schema from first row
    const sample = allRows[0];
    const columns = Object.keys(sample).map(col => {
      const safeCol = col.replace(/[^a-zA-Z0-9_]/g, '_');
      return `"${safeCol}" ${inferSqliteType(sample[col])}`;
    });
    const colNames = Object.keys(sample).map(c => `"${c.replace(/[^a-zA-Z0-9_]/g, '_')}"`);

    try {
      db.exec(`CREATE TABLE IF NOT EXISTS "${tableName}" (${columns.join(', ')})`);

      const insert = db.prepare(
        `INSERT INTO "${tableName}" (${colNames.join(', ')}) VALUES (${colNames.map(() => '?').join(', ')})`
      );

      const insertMany = db.transaction((rows) => {
        for (const row of rows) {
          insert.run(Object.values(row).map(v => {
            if (typeof v === 'boolean') return v ? 1 : 0;
            if (v === null || v === undefined) return null;
            return typeof v === 'object' ? JSON.stringify(v) : v;
          }));
        }
      });

      insertMany(allRows);
      console.log(`✅ ${tableName}: ${allRows.length} rows loaded.`);
    } catch (e) {
      console.error(`❌ Failed to load ${tableName}:`, e.message);
    }
  }

  console.log('\n🎉 Database initialized at:', dbPath);
  db.close();
}

initDb().catch(console.error);
