/**
 * Database Reset Script
 *
 * WARNING: This script will DELETE ALL DATA from your database!
 * Use with caution. Only run this in development.
 *
 * Usage:
 *   npx tsx scripts/reset-database.ts
 */

import { db } from '../lib/db'

async function resetDatabase() {
  console.log('🚨 WARNING: This will delete ALL data from the database!')
  console.log('Starting in 3 seconds... Press Ctrl+C to cancel')

  await new Promise(resolve => setTimeout(resolve, 3000))

  console.log('\n🗑️  Deleting all data...\n')

  try {
    // Delete in correct order to respect foreign key constraints

    // 1. Delete child records first
    console.log('Deleting output comments...')
    const deletedComments = await db.outputComment.deleteMany({})
    console.log(`✅ Deleted ${deletedComments.count} output comments`)

    console.log('Deleting outputs...')
    const deletedOutputs = await db.output.deleteMany({})
    console.log(`✅ Deleted ${deletedOutputs.count} outputs`)

    console.log('Deleting tasks...')
    const deletedTasks = await db.task.deleteMany({})
    console.log(`✅ Deleted ${deletedTasks.count} tasks`)

    console.log('Deleting agents...')
    const deletedAgents = await db.agent.deleteMany({})
    console.log(`✅ Deleted ${deletedAgents.count} agents`)

    console.log('Deleting messages...')
    const deletedMessages = await db.message.deleteMany({})
    console.log(`✅ Deleted ${deletedMessages.count} messages`)

    console.log('Deleting audit logs...')
    const deletedAuditLogs = await db.auditLogEntry.deleteMany({})
    console.log(`✅ Deleted ${deletedAuditLogs.count} audit logs`)

    console.log('Deleting email subscribers...')
    const deletedSubscribers = await db.emailSubscriber.deleteMany({})
    console.log(`✅ Deleted ${deletedSubscribers.count} email subscribers`)

    console.log('Deleting email campaigns...')
    const deletedCampaigns = await db.emailCampaign.deleteMany({})
    console.log(`✅ Deleted ${deletedCampaigns.count} email campaigns`)

    console.log('Deleting email logs...')
    const deletedEmailLogs = await db.emailLog.deleteMany({})
    console.log(`✅ Deleted ${deletedEmailLogs.count} email logs`)

    console.log('Deleting email schedules...')
    const deletedEmailSchedules = await db.emailSchedule.deleteMany({})
    console.log(`✅ Deleted ${deletedEmailSchedules.count} email schedules`)

    // 2. Delete parent records
    console.log('Deleting projects...')
    const deletedProjects = await db.project.deleteMany({})
    console.log(`✅ Deleted ${deletedProjects.count} projects`)

    console.log('Deleting payments...')
    const deletedPayments = await db.payment.deleteMany({})
    console.log(`✅ Deleted ${deletedPayments.count} payments`)

    console.log('Deleting subscriptions...')
    const deletedSubscriptions = await db.subscription.deleteMany({})
    console.log(`✅ Deleted ${deletedSubscriptions.count} subscriptions`)

    console.log('Deleting users...')
    const deletedUsers = await db.user.deleteMany({})
    console.log(`✅ Deleted ${deletedUsers.count} users`)

    console.log('\n✅ Database reset complete!')
    console.log('All test data has been removed.')
    console.log('\n📊 Summary:')
    console.log(`   Users: ${deletedUsers.count}`)
    console.log(`   Projects: ${deletedProjects.count}`)
    console.log(`   Agents: ${deletedAgents.count}`)
    console.log(`   Tasks: ${deletedTasks.count}`)
    console.log(`   Outputs: ${deletedOutputs.count}`)
    console.log(`   Subscriptions: ${deletedSubscriptions.count}`)
    console.log(`   Email Subscribers: ${deletedSubscribers.count}`)
    console.log('\n🎉 Your database is now clean and ready for production!')

  } catch (error) {
    console.error('\n❌ Error resetting database:', error)
    throw error
  } finally {
    await db.$disconnect()
  }
}

// Run the reset
resetDatabase()
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
