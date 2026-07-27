require('dotenv').config({ path: 'd:/JAVA/BoiVerse/backend/.env' });
const jwt = require('jsonwebtoken');
const http = require('http');
const FormData = require('form-data'); // this might not be installed, we can just use manual JSON if we change the route. But wait, it's multer. Let's just create a raw multipart request or use fetch if Node > 18.

async function run() {
    const token = jwt.sign({ user_id: 1, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '1h' });

    // Use native fetch (Node 18+)
    const formData = new FormData();
    formData.append('content', 'This is a test post');

    const res = await fetch('http://localhost:5000/api/posts', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer ' + token
        },
        body: formData
    });

    const data = await res.json();
    console.log(res.status, data);
}

run();
