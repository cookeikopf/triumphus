const crypto = require('crypto');

console.log('='.repeat(60));
console.log('🔑 Generated Secret Keys for .env.local');
console.log('='.repeat(60));
console.log('\nNEXTAUTH_SECRET (copy this):');
console.log(crypto.randomBytes(32).toString('base64'));
console.log('\nENCRYPTION_KEY (copy this):');
console.log(crypto.randomBytes(32).toString('hex'));
console.log('\n' + '='.repeat(60));
console.log('✅ Copy these values to your .env.local file');
console.log('='.repeat(60));
