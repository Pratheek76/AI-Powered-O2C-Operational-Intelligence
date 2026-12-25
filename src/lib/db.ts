import Database from "better-sqlite3";
import path from "path";

// Singleton — initialized ONCE for the lifetime of the server process
let db: Database.Database | null = null;

export function getDb(): Database.Database {
    if (!db) {
        const dbPath = path.join(process.cwd(), "data", "o2c.db");
        db = new Database(dbPath, { readonly: false });
        // Enable WAL mode for better concurrent read performance
        db.pragma("journal_mode = WAL");
    }
    return db;
}

export function runQuery(query: string): any[] {
    const database = getDb();
    try {
        const stmt = database.prepare(query);
        return stmt.all();
    } catch (err: any) {
        // If it's a SELECT-like statement that fails, re-throw with context
        throw new Error(`Query failed: ${err.message}`);
    }
}
