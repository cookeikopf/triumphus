// Test if .env.local is loaded correctly
require('dotenv').config({ path: '.env.local' });

console.log('='.repeat(60));
console.log('Environment Variable Check');
console.log('='.repeat(60));
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('DATABASE_URL value:', process.env.DATABASE_URL ? 'Found (' + process.env.DATABASE_URL.substring(0, 30) + '...)' : 'NOT FOUND');
console.log('NEXTAUTH_SECRET exists:', !!process.env.NEXTAUTH_SECRET);
console.log('ENCRYPTION_KEY exists:', !!process.env.ENCRYPTION_KEY);
console.log('='.repeat(60));

if (!process.env.DATABASE_URL) {
  console.log('\n❌ ERROR: DATABASE_URL is not set!');
  console.log('Please check your .env.local file.\n');
} else {
  console.log('\n✅ All required variables found!\n');
}
