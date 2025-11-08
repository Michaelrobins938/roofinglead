#!/usr/bin/env node

import { createTenantWithAISettings, setupAIAgentForExistingTenant, configureCommunicationChannels, seedDemoLeadsForTenant } from './tenant-onboarding';
import { PrismaClient } from '@prisma/client';
import { program } from 'commander';

const prisma = new PrismaClient();

program
  .name('ai-revenue-engine-tenant-onboard')
  .description('CLI to onboard tenants for AI Revenue Engine')
  .version('1.0.0');

program
  .command('create-tenant')
  .description('Create a new tenant with AI Revenue Engine settings')
  .option('-n, --name <name>', 'Tenant name')
  .option('-s, --subdomain <subdomain>', 'Tenant subdomain')
  .option('-e, --admin-email <email>', 'Admin email')
  .option('-b, --brand-voice <voice>', 'Brand voice for AI agent')
  .action(async (options) => {
    try {
      const tenant = await createTenantWithAISettings({
        name: options.name,
        subdomain: options.subdomain,
        adminEmail: options.adminEmail,
        brandVoice: options.brandVoice
      });
      
      console.log(`✅ Tenant ${tenant.name} created successfully!`);
      process.exit(0);
    } catch (error) {
      console.error('Error creating tenant:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

program
  .command('setup-existing-tenant')
  .description('Setup AI Revenue Engine for an existing tenant')
  .option('-t, --tenant-id <id>', 'Tenant ID')
  .action(async (options) => {
    try {
      await setupAIAgentForExistingTenant(options.tenantId);
      console.log(`✅ AI Revenue Engine configured for tenant ${options.tenantId}`);
      process.exit(0);
    } catch (error) {
      console.error('Error setting up AI agent for existing tenant:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

program
  .command('configure-channels')
  .description('Configure communication channels for a tenant')
  .option('-t, --tenant-id <id>', 'Tenant ID')
  .option('-e, --email-provider <provider>', 'Email provider (e.g., SendGrid)')
  .option('-ea, --email-api-key <key>', 'Email API key')
  .option('-ed, --email-domain <domain>', 'Email sender domain')
  .option('-s, --sms-provider <provider>', 'SMS provider (e.g., Twilio)')
  .option('-sa, --sms-api-key <key>', 'SMS API key')
  .option('-sn, --sms-number <number>', 'SMS sender number')
  .action(async (options) => {
    try {
      const channels: any = {};
      
      if (options.emailProvider && options.emailApiKey && options.emailDomain) {
        channels.email = {
          provider: options.emailProvider,
          apiKey: options.emailApiKey,
          senderDomain: options.emailDomain
        };
      }
      
      if (options.smsProvider && options.smsApiKey && options.smsNumber) {
        channels.sms = {
          provider: options.smsProvider,
          apiKey: options.smsApiKey,
          senderNumber: options.smsNumber
        };
      }
      
      await configureCommunicationChannels(options.tenantId, channels);
      console.log(`✅ Communication channels configured for tenant ${options.tenantId}`);
      process.exit(0);
    } catch (error) {
      console.error('Error configuring communication channels:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

program
  .command('seed-demo-leads')
  .description('Seed demo leads for a tenant')
  .option('-t, --tenant-id <id>', 'Tenant ID')
  .option('-f, --file <file>', 'Path to CSV file with lead data')
  .action(async (options) => {
    try {
      // For now, we'll use sample data
      // In a real implementation, this would read from a CSV file
      const sampleLeads = [
        {
          name: 'John Smith',
          email: 'john@acmeremodeling.com',
          company: 'Acme Remodeling',
          website: 'acmeremodeling.com',
          source: 'Job posting: Front Desk Receptionist',
          priorityTier: 'A+'
        },
        {
          name: 'Jane Doe',
          email: 'jane@bakerlegal.com',
          phone: '+1234567890',
          company: 'Baker Legal Services',
          website: 'bakerlegal.com',
          source: 'LinkedIn Sales Navigator',
          priorityTier: 'A'
        }
      ];
      
      await seedDemoLeadsForTenant(options.tenantId, sampleLeads);
      console.log(`✅ Demo leads seeded for tenant ${options.tenantId}`);
      process.exit(0);
    } catch (error) {
      console.error('Error seeding demo leads:', error);
      process.exit(1);
    } finally {
      await prisma.$disconnect();
    }
  });

program.parse();