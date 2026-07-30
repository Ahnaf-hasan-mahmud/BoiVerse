const pool = require('./src/config/db');
Promise.all(['users', 'books', 'posts'].map(t => pool.execute(`DESCRIBE ${t}`)))
  .then(res => {
    res.forEach((r, i) => console.log(['users', 'books', 'posts'][i], r[0]));
    process.exit(0);
  }).catch(console.error);
