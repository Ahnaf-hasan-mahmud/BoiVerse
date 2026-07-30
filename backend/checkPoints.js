const pool = require('./src/config/db');
async function run() {
    try {
        const [users] = await pool.execute('SELECT user_id, full_name, points FROM users');
        console.log(users);
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
run();
