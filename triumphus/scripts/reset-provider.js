/**
 * Reset all users to use Google AI provider
 * Run with: node reset-provider.js
 */

const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('🔧 Resetting all users to Google AI provider...')

  const result = await prisma.user.updateMany({
    data: {
      apiProvider: 'google',
    },
  })

  console.log(`✅ Updated ${result.count} users to use Google AI`)
  console.log('✅ All users will now use Google AI (fast & free)')
}

main()
  .then(async () => {
    await prisma.$disconnect()
    console.log('\n✅ Done! Restart your dev server: npm run dev')
  })
  .catch(async (e) => {
    console.error('❌ Error:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
