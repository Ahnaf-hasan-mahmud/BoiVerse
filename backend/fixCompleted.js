const pool = require('./src/config/db');

async function fixCompleted() {
    try {
        console.log("Fixing completed requests...");
        const [requests] = await pool.execute("SELECT * FROM exchange_requests WHERE status = 'COMPLETED'");
        for (let req of requests) {
            console.log(`Fixing Request ID: ${req.request_id}`);
            
            // Swap requested book to requester
            await pool.execute(
                'UPDATE books SET owner_id = ?, availability = ? WHERE book_id = ?',
                [req.requester_id, 'AVAILABLE', req.requested_book_id]
            );
            
            // Swap offered book to owner
            await pool.execute(
                'UPDATE books SET owner_id = ?, availability = ? WHERE book_id = ?',
                [req.owner_id, 'AVAILABLE', req.offered_book_id]
            );
        }
        console.log("All completed requests fixed.");
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
fixCompleted();
