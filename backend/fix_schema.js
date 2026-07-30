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
        await pool.query(`ALTER TABLE books 
            MODIFY title VARCHAR(255) NOT NULL, 
            MODIFY author VARCHAR(255) NOT NULL, 
            MODIFY genre VARCHAR(255) NOT NULL, 
            MODIFY book_condition VARCHAR(100) NOT NULL, 
            MODIFY availability VARCHAR(50) DEFAULT 'AVAILABLE', 
            MODIFY is_archived BOOLEAN DEFAULT FALSE, 
            MODIFY created_at DATETIME NOT NULL;`);
        console.log('Altered books table successfully.');
    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
run();
