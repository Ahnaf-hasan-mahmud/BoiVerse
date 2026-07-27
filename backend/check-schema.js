const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkSchema() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });
    const [rows] = await conn.query('DESCRIBE users');
    console.log('users table columns:');
    rows.forEach(r => console.log(r.Field, r.Type, r.Default));
    
    // Check what actual values are stored
    const [users] = await conn.query('SELECT user_id, role, status FROM users LIMIT 3');
    console.log('\nActual stored values:');
    users.forEach(u => console.log(u));
    
    await conn.end();
}
checkSchema().catch(console.error);
