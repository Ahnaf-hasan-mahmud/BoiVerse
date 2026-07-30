const pool = require('./src/config/db');

async function cleanup() {
    try {
        console.log("Starting cleanup of old data...");
        
        // Disable foreign key checks temporarily
        await pool.execute('SET FOREIGN_KEY_CHECKS = 0;');
        
        // Find all users that are NOT demo users
        const [oldUsers] = await pool.execute(
            `SELECT user_id FROM users WHERE username NOT LIKE 'demo_user_%'`
        );
        
        if (oldUsers.length === 0) {
            console.log("No old users found. Only demo data exists.");
        } else {
            const oldUserIds = oldUsers.map(u => u.user_id);
            console.log(`Found ${oldUserIds.length} old users to delete.`);
            
            // Delete related data for old users
            const placeholders = oldUserIds.map(() => '?').join(',');
            
            await pool.execute(`DELETE FROM notifications WHERE user_id IN (${placeholders})`, oldUserIds);
            await pool.execute(`DELETE FROM messages WHERE sender_id IN (${placeholders}) OR receiver_id IN (${placeholders})`, [...oldUserIds, ...oldUserIds]);
            await pool.execute(`DELETE FROM likes WHERE user_id IN (${placeholders})`, oldUserIds);
            await pool.execute(`DELETE FROM comments WHERE user_id IN (${placeholders})`, oldUserIds);
            await pool.execute(`DELETE FROM exchange_requests WHERE requester_id IN (${placeholders})`, oldUserIds);
            await pool.execute(`DELETE FROM posts WHERE user_id IN (${placeholders})`, oldUserIds);
            await pool.execute(`DELETE FROM books WHERE owner_id IN (${placeholders})`, oldUserIds);
            
            // Delete the old users themselves
            await pool.execute(`DELETE FROM users WHERE user_id IN (${placeholders})`, oldUserIds);
            
            console.log("Old user data cleaned up successfully.");
        }
        
        // Additional cleanup: just to be absolutely sure no orphaned records exist
        console.log("Cleaning up orphaned records...");
        await pool.execute(`DELETE FROM books WHERE owner_id NOT IN (SELECT user_id FROM users)`);
        await pool.execute(`DELETE FROM posts WHERE user_id NOT IN (SELECT user_id FROM users)`);
        await pool.execute(`DELETE FROM comments WHERE user_id NOT IN (SELECT user_id FROM users)`);
        await pool.execute(`DELETE FROM likes WHERE user_id NOT IN (SELECT user_id FROM users)`);
        await pool.execute(`DELETE FROM exchange_requests WHERE requester_id NOT IN (SELECT user_id FROM users)`);
        await pool.execute(`DELETE FROM messages WHERE sender_id NOT IN (SELECT user_id FROM users) OR receiver_id NOT IN (SELECT user_id FROM users)`);
        await pool.execute(`DELETE FROM notifications WHERE user_id NOT IN (SELECT user_id FROM users)`);

        // Re-enable foreign key checks
        await pool.execute('SET FOREIGN_KEY_CHECKS = 1;');
        
        console.log("Cleanup complete!");
        process.exit(0);
    } catch (err) {
        console.error("Cleanup failed:", err);
        // Try to re-enable foreign key checks even on error
        try { await pool.execute('SET FOREIGN_KEY_CHECKS = 1;'); } catch(e) {}
        process.exit(1);
    }
}

cleanup();
