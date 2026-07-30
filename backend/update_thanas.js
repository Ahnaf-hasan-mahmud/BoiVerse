const pool = require('./src/config/db');

async function updateThanas() {
    try {
        console.log("Updating demo users with thanas...");
        
        const thanas = [
            "Chawkbazar, Chattogram",
            "Pahartali, Chattogram",
            "Halishahar, Chattogram",
            "Panchlaish, Chattogram",
            "Khulshi, Chattogram",
            "Kotwali, Chattogram",
            "Double Mooring, Chattogram",
            "Bakalia, Chattogram",
            "Patenga, Chattogram",
            "Chandgaon, Chattogram"
        ];
        
        // Get demo users
        const [users] = await pool.execute(`SELECT user_id FROM users WHERE username LIKE 'demo_user_%'`);
        
        for (let i = 0; i < users.length; i++) {
            const userId = users[i].user_id;
            const randomThana = thanas[i % thanas.length];
            await pool.execute(`UPDATE users SET location = ? WHERE user_id = ?`, [randomThana, userId]);
        }
        
        console.log("Thanas updated successfully!");
        process.exit(0);
    } catch (err) {
        console.error("Update failed:", err);
        process.exit(1);
    }
}

updateThanas();
