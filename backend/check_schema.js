require('dotenv').config({ path: 'd:/JAVA/BoiVerse/backend/.env' });
const mysql = require('mysql2/promise');

async function run() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'boiverse'
    });

    try {
        const [rows] = await pool.query("SHOW COLUMNS FROM books");
        console.log(rows);
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
run();
