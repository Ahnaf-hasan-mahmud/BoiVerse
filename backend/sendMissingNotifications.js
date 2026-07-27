const pool = require('./src/config/db');
const notificationService = require('./src/services/notificationService');

async function sendMissingNotifications() {
    try {
        console.log("Sending missing notifications...");
        const [requests] = await pool.execute("SELECT * FROM exchange_requests WHERE status = 'COMPLETED'");
        for (let request of requests) {
            console.log(`Sending for Request ID: ${request.request_id}`);
            
            const [requesterRow] = await pool.execute('SELECT full_name FROM users WHERE user_id = ?', [request.requester_id]);
            const [ownerRow] = await pool.execute('SELECT full_name FROM users WHERE user_id = ?', [request.owner_id]);
            const requesterName = requesterRow[0]?.full_name || 'Someone';
            const ownerName = ownerRow[0]?.full_name || 'Someone';

            // Check if notification already exists to prevent duplicates
            const [existing1] = await pool.execute('SELECT * FROM notifications WHERE type="EXCHANGE_COMPLETED" AND reference_id=? AND user_id=?', [request.request_id, request.owner_id]);
            if (existing1.length === 0) {
                await notificationService.createNotification(
                    request.owner_id,
                    'EXCHANGE_COMPLETED',
                    'Exchange Completed!',
                    `The exchange with ${requesterName} is complete. The new book has been added to your library!`,
                    request.request_id
                );
            }

            const [existing2] = await pool.execute('SELECT * FROM notifications WHERE type="EXCHANGE_COMPLETED" AND reference_id=? AND user_id=?', [request.request_id, request.requester_id]);
            if (existing2.length === 0) {
                await notificationService.createNotification(
                    request.requester_id,
                    'EXCHANGE_COMPLETED',
                    'Exchange Completed!',
                    `The exchange with ${ownerName} is complete. The new book has been added to your library!`,
                    request.request_id
                );
            }
        }
        console.log("Missing notifications sent.");
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
sendMissingNotifications();
