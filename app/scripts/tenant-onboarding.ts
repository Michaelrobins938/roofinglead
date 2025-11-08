import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTenantWithAISettings(tenantData: {
  name: string;
  subdomain: string;
  adminEmail: string;
  brandVoice?: string;
  defaultOutreachSettings?: any;
}) {
  try {
    // Create the tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: tenantData.name,
        subdomain: tenantData.subdomain,
        settings: {
          brandVoice: tenantData.brandVoice || 'professional, concise',
          aiAgentSettings: {
            autoOutreachEnabled: true,
            defaultChannels: ['email', 'sms'],
            businessHours: {
              start: '09:00',
              end: '17:00',
              timezone: 'America/Chicago'
            }
          }
        }
      }
    });

    // Create default AI agent settings for the tenant
    await prisma.tenantSetting.create({
      data: {
        tenantId: tenant.id,
        key: 'ai_agent_config',
        value: JSON.stringify({
          enabled: true,
          default_channels: ['email', 'sms'],
          max_daily_outreach: 50,
          follow_up_sequence: [
            { delay_hours: 24, channel: 'email' },
            { delay_hours: 48, channel: 'sms' }
          ],
          business_hours_only: true
        }),
        type: 'json'
      }
    });

    // Create default follow-up sequence for AI agent
    await prisma.followUpSequence.create({
      data: {
        name: 'AI Revenue Engine Default',
        trigger: 'ai_outreach',
        isActive: true,
        steps: [
          {
            channel: 'email',
            delayHours: 24,
            template: 'Following up on our initial outreach about AI receptionist services...'
          },
          {
            channel: 'sms',
            delayHours: 48,
            template: 'Quick follow up about reducing front desk costs with AI...'
          }
        ],
        createdBy: 'system'
      }
    });

    // Create default AI content templates
    await prisma.aIContent.create({
      data: {
        userId: null, // System-generated
        type: 'EMAIL',
        inputPrompt: 'Default outreach template for new leads',
        content: `Hi {company_name},

I noticed your company might benefit from an AI receptionist solution. {tenant_name} offers a service that can reduce front desk costs by up to 80% while improving customer service.

Would you be interested in a quick demo?

Best,
AI Revenue Agent`,
        contentType: 'outreach',
        category: 'lead_generation',
        status: 'APPROVED'
      }
    });

    console.log(`✅ Tenant ${tenant.name} created successfully with AI Revenue Engine settings`);
    return tenant;
  } catch (error) {
    console.error('Error creating tenant with AI settings:', error);
    throw error;
  }
}

async function setupAIAgentForExistingTenant(tenantId: string) {
  try {
    // Check if tenant exists
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId }
    });

    if (!tenant) {
      throw new Error(`Tenant with ID ${tenantId} not found`);
    }

    // Create AI agent settings for existing tenant
    await prisma.tenantSetting.upsert({
      where: {
        tenantId_key: {
          tenantId,
          key: 'ai_agent_config'
        }
      },
      update: {
        value: JSON.stringify({
          enabled: true,
          default_channels: ['email', 'sms'],
          max_daily_outreach: 50,
          follow_up_sequence: [
            { delay_hours: 24, channel: 'email' },
            { delay_hours: 48, channel: 'sms' }
          ],
          business_hours_only: true
        }),
        type: 'json'
      },
      create: {
        tenantId,
        key: 'ai_agent_config',
        value: JSON.stringify({
          enabled: true,
          default_channels: ['email', 'sms'],
          max_daily_outreach: 50,
          follow_up_sequence: [
            { delay_hours: 24, channel: 'email' },
            { delay_hours: 48, channel: 'sms' }
          ],
          business_hours_only: true
        }),
        type: 'json'
      }
    });

    // Create default follow-up sequence if it doesn't exist
    const existingSequence = await prisma.followUpSequence.findFirst({
      where: {
        name: 'AI Revenue Engine Default',
        createdBy: tenantId
      }
    });

    if (!existingSequence) {
      await prisma.followUpSequence.create({
        data: {
          name: 'AI Revenue Engine Default',
          trigger: 'ai_outreach',
          isActive: true,
          steps: [
            {
              channel: 'email',
              delayHours: 24,
              template: 'Following up on our initial outreach about AI receptionist services...'
            },
            {
              channel: 'sms',
              delayHours: 48,
              template: 'Quick follow up about reducing front desk costs with AI...'
            }
          ],
          createdBy: tenantId
        }
      });
    }

    console.log(`✅ AI Revenue Engine configured for existing tenant ${tenant.name}`);
  } catch (error) {
    console.error('Error setting up AI agent for existing tenant:', error);
    throw error;
  }
}

async function configureCommunicationChannels(tenantId: string, channels: {
  email?: {
    provider: string;
    apiKey: string;
    senderDomain: string;
  };
  sms?: {
    provider: string;
    apiKey: string;
    senderNumber: string;
  };
  voice?: {
    provider: string;
    apiKey: string;
  };
}) {
  try {
    // Store communication channel configurations in tenant settings
    if (channels.email) {
      await prisma.tenantSetting.upsert({
        where: {
          tenantId_key: {
            tenantId,
            key: 'email_config'
          }
        },
        update: {
          value: JSON.stringify(channels.email)
        },
        create: {
          tenantId,
          key: 'email_config',
          value: JSON.stringify(channels.email),
          type: 'json'
        }
      });
    }

    if (channels.sms) {
      await prisma.tenantSetting.upsert({
        where: {
          tenantId_key: {
            tenantId,
            key: 'sms_config'
          }
        },
        update: {
          value: JSON.stringify(channels.sms)
        },
        create: {
          tenantId,
          key: 'sms_config',
          value: JSON.stringify(channels.sms),
          type: 'json'
        }
      });
    }

    if (channels.voice) {
      await prisma.tenantSetting.upsert({
        where: {
          tenantId_key: {
            tenantId,
            key: 'voice_config'
          }
        },
        update: {
          value: JSON.stringify(channels.voice)
        },
        create: {
          tenantId,
          key: 'voice_config',
          value: JSON.stringify(channels.voice),
          type: 'json'
        }
      });
    }

    console.log(`✅ Communication channels configured for tenant ${tenantId}`);
  } catch (error) {
    console.error('Error configuring communication channels:', error);
    throw error;
  }
}

async function seedDemoLeadsForTenant(tenantId: string, leads: Array<{
  name: string;
  email?: string;
  phone?: string;
  company: string;
  website?: string;
  source?: string;
  priorityTier?: string;
}>) {
  try {
    // Create demo leads for the tenant
    for (const lead of leads) {
      const account = await prisma.account.create({
        data: {
          name: lead.company,
          city: '', // Would extract from lead data if available
          website: lead.website || '',
          source: lead.source || 'AI Revenue Engine Demo',
          priorityTier: lead.priorityTier || 'B',
          status: 'ACTIVE',
          prospectTier: lead.priorityTier || 'B'
        }
      });

      // Associate the account with the tenant
      await prisma.tenantClientAccount.create({
        data: {
          tenantId,
          accountId: account.id,
          status: 'ACTIVE'
        }
      });

      // Create contact if email or phone is provided
      if (lead.email || lead.phone) {
        await prisma.contact.create({
          data: {
            accountId: account.id,
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            role: 'Decision Maker'
          }
        });
      }
    }

    console.log(`✅ ${leads.length} demo leads created for tenant ${tenantId}`);
  } catch (error) {
    console.error('Error seeding demo leads:', error);
    throw error;
  }
}

// Example usage function
async function example() {
  try {
    // Example: Create a new tenant with AI Revenue Engine settings
    const newTenant = await createTenantWithAISettings({
      name: 'Acme Agency',
      subdomain: 'acme',
      adminEmail: 'admin@acme.com',
      brandVoice: 'consultative, value-focused',
    });

    // Configure communication channels for the tenant
    await configureCommunicationChannels(newTenant.id, {
      email: {
        provider: 'SendGrid',
        apiKey: 'your-sendgrid-api-key',
        senderDomain: 'acme.com'
      },
      sms: {
        provider: 'Twilio',
        apiKey: 'your-twilio-api-key',
        senderNumber: '+1234567890'
      }
    });

    // Seed demo leads
    await seedDemoLeadsForTenant(newTenant.id, [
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
    ]);

    console.log('🎉 Tenant setup complete with AI Revenue Engine!');
  } catch (error) {
    console.error('Error in example:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Export functions for use in other modules
export {
  createTenantWithAISettings,
  setupAIAgentForExistingTenant,
  configureCommunicationChannels,
  seedDemoLeadsForTenant
};

// Run example if this file is executed directly
if (require.main === module) {
  example();
}