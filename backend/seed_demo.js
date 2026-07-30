const bcrypt = require('bcrypt');
const pool = require('./src/config/db');

async function seed() {
    try {
        console.log("Starting seed...");
        const passwordHash = await bcrypt.hash("password123", 10);
        
        // Clean up previous demo data
        await pool.execute(`DELETE FROM posts WHERE user_id IN (SELECT user_id FROM users WHERE username LIKE 'demo_user_%')`);
        await pool.execute(`DELETE FROM books WHERE owner_id IN (SELECT user_id FROM users WHERE username LIKE 'demo_user_%')`);
        await pool.execute(`DELETE FROM users WHERE username LIKE 'demo_user_%'`);
        
        for (let i = 1; i <= 10; i++) {
            const email = `demo${i}@boiverse.com`;
            const username = `demo_user_${i}`;
            const fullName = `Demo User ${i}`;
            const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=DemoUser${i}`;
            
            // Insert user
            const [userResult] = await pool.execute(
                `INSERT INTO users (full_name, username, email, password, location, profile_picture, bio, points)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [fullName, username, email, passwordHash, 'Chattogram', avatar, 'Hello! I am a demo user who loves reading books.', Math.floor(Math.random() * 100)]
            );
            
            const userId = userResult.insertId;
            console.log(`Created user ${email}`);

            // Insert 2 books
            for (let j = 1; j <= 2; j++) {
                const bookTitle = `Demo Book ${i}-${j}: The Adventure`;
                const bookCover = `https://picsum.photos/seed/book${i}${j}/400/600`;
                await pool.execute(
                    `INSERT INTO books (owner_id, title, author, genre, description, book_condition, availability, image_url, created_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
                    [userId, bookTitle, `Author ${i}`, 'Fiction', `This is a demo book description for book ${j} owned by demo user ${i}.`, 'Good', 'AVAILABLE', bookCover]
                );
            }

            // Insert 2 posts
            for (let k = 1; k <= 2; k++) {
                const postImage = `https://picsum.photos/seed/post${i}${k}/600/400`;
                await pool.execute(
                    `INSERT INTO posts (user_id, content, image_url)
                     VALUES (?, ?, ?)`,
                    [userId, `Just finished reading a fantastic book today! Highly recommend it to everyone. #reading #demo${k}`, postImage]
                );
            }
        }

        console.log("Seed complete! 10 users created successfully.");
        process.exit(0);
    } catch (err) {
        console.error("Seed failed:", err);
        process.exit(1);
    }
}

seed();
