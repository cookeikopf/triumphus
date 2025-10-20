require('dotenv').config({ path: '.env.test' });
console.log('DATABASE_URL loaded:', !!process.env.DATABASE_URL);
