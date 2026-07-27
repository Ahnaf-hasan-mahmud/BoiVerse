const pool = require('./src/config/db');
async function awardRetroactivePoints() {
    try {
        console.log("Awarding retroactive points...");
        
        // Award points for completed exchanges (10 points to both owner and requester)
        const [completedExchanges] = await pool.execute("SELECT requester_id, owner_id FROM exchange_requests WHERE status = 'COMPLETED'");
        for (let exchange of completedExchanges) {
            console.log(`Awarding 10 points to ${exchange.requester_id} and ${exchange.owner_id} for exchange...`);
            await pool.execute('UPDATE users SET points = points + 10 WHERE user_id IN (?, ?)', [exchange.requester_id, exchange.owner_id]);
        }

        // Award points for existing posts (5 points per post)
        const [posts] = await pool.execute("SELECT user_id, COUNT(*) as postCount FROM posts GROUP BY user_id");
        for (let userPosts of posts) {
            const pointsToAdd = userPosts.postCount * 5;
            console.log(`Awarding ${pointsToAdd} points to user ${userPosts.user_id} for ${userPosts.postCount} posts...`);
            await pool.execute('UPDATE users SET points = points + ? WHERE user_id = ?', [pointsToAdd, userPosts.user_id]);
        }

        console.log("Done.");
    } catch(e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
awardRetroactivePoints();
