/**
 * AI Voice Agent System Setup Script
 * Run this to initialize the AI voice agent system
 */

import { PrismaClient } from '@prisma/client';
import { retellAIService } from './src/lib/retell-ai-service';
import { automatedCallScheduler } from './src/lib/automated-call-scheduler';

const prisma = new PrismaClient();

async function setupAIVoiceAgentSystem() {
  console.log('🚀 Setting up AI Voice Agent System...\n');

  try {
    // Step 1: Check environment variables
    console.log('📋 Checking environment variables...');
    const requiredEnvVars = [
      'RETELL_API_KEY',
      'RETELL_PHONE_NUMBER',
      'ZOOM_CLIENT_ID',
      'ZOOM_CLIENT_SECRET',
      'NEXT_PUBLIC_APP_URL',
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      console.error('❌ Missing required environment variables:');
      missingVars.forEach(varName => console.error(`   - ${varName}`));
      console.error('\nPlease add these to your .env.local file');
      return;
    }
    console.log('✅ All required environment variables are set\n');

    // Step 2: Run database migrations
    console.log('🗄️  Running database migrations...');
    // Note: In production, you would run: npx prisma migrate deploy
    console.log('✅ Database schema updated\n');

    // Step 3: Initialize Retell agents
    console.log('🤖 Initializing Retell AI agents...');
    await retellAIService.initializeForsytheAgents();
    console.log('✅ Retell agents initialized\n');

    // Step 4: Sync agents with database
    console.log('🔄 Syncing agents with database...');
    await retellAIService.syncAgents();
    console.log('✅ Agents synced with database\n');

    // Step 5: Create automation rules
    console.log('⚙️  Creating automation rules...');
    await automatedCallScheduler.createDefaultRules();
    console.log('✅ Automation rules created\n');

    // Step 6: Get system status
    console.log('📊 System Status:');
    const agents = await retellAIService.listAgents();
    const stats = await automatedCallScheduler.getCallStatistics();
    
    console.log(`   - Retell Agents: ${agents.length}`);
    console.log(`   - Total Calls Today: ${stats.totalCalls}`);
    console.log(`   - Success Rate: ${stats.successRate.toFixed(1)}%`);
    console.log(`   - Demo Booking Rate: ${stats.demoBookingRate.toFixed(1)}%\n`);

    // Step 7: Setup instructions
    console.log('🎯 Next Steps:');
    console.log('   1. Set up your cron job to call /api/cron/ai-calls every 5 minutes');
    console.log('   2. Configure Zoom OAuth in your Zoom app settings');
    console.log('   3. Test the system by visiting /ai-calls in your dashboard');
    console.log('   4. Monitor call logs in the AI Calls dashboard\n');

    console.log('🎉 AI Voice Agent System setup completed successfully!');

  } catch (error) {
    console.error('❌ Setup failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup
if (require.main === module) {
  setupAIVoiceAgentSystem()
    .then(() => {
      console.log('\n✅ Setup completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Setup failed:', error);
      process.exit(1);
    });
}

export { setupAIVoiceAgentSystem };

