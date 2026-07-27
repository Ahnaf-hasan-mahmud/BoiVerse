const pool = require('./src/config/db');

async function testComplete() {
    try {
        console.log("Checking requests...");
        const [requests] = await pool.execute("SELECT * FROM exchange_requests WHERE status = 'COMPLETED'");
        if (requests.length > 0) {
            console.log("Completed requests found:");
            for (let req of requests) {
                console.log(`Request ID: ${req.request_id}, Requester: ${req.requester_id}, Owner: ${req.owner_id}`);
                const [books1] = await pool.execute("SELECT book_id, owner_id, availability FROM books WHERE book_id = ?", [req.requested_book_id]);
                console.log(`Requested Book ID ${req.requested_book_id} -> Current Owner: ${books1[0]?.owner_id}`);
                const [books2] = await pool.execute("SELECT book_id, owner_id, availability FROM books WHERE book_id = ?", [req.offered_book_id]);
                console.log(`Offered Book ID ${req.offered_book_id} -> Current Owner: ${books2[0]?.owner_id}`);
            }
        } else {
            console.log("No completed requests found.");
        }
    } catch (e) {
        console.error(e);
    } finally {
        process.exit(0);
    }
}
testComplete();
