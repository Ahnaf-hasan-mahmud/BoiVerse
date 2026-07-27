const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixSchema() {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true
    });

    console.log('Fixing role and status column types...');

    // Alter the columns to correct VARCHAR types
    await conn.query(`
        ALTER TABLE users
            MODIFY COLUMN role VARCHAR(50) NOT NULL DEFAULT 'user',
            MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE';
    `);

    // Fix the existing stored values (tinyint 1 was stored for 'user' and 'ACTIVE')
    await conn.query(`
        UPDATE users SET role = 'user' WHERE role = '1';
        UPDATE users SET status = 'ACTIVE' WHERE status = '1';
    `);

    // Verify
    const [rows] = await conn.query('DESCRIBE users');
    const roleCol = rows.find(r => r.Field === 'role');
    const statusCol = rows.find(r => r.Field === 'status');
    console.log('role column:', roleCol.Type, 'Default:', roleCol.Default);
    console.log('status column:', statusCol.Type, 'Default:', statusCol.Default);

    const [users] = await conn.query('SELECT user_id, role, status FROM users');
    console.log('Stored values after fix:', users);

    await conn.end();
    console.log('Done.');
}

fixSchema().catch(console.error);
