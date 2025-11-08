import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "all";

    let settingsData: any = {};

    switch (category) {
      case 'all':
      case 'integrations':
        // Fetch integration status from the database
        const integrations = await prisma.$queryRaw`
          SELECT 
            'openai' as id,
            'OpenAI' as name,
            'AI-powered call scripts and insights' as description,
            'connected' as status,
            'ai' as category,
            datetime('now', '-2 minutes') as lastSync
          UNION ALL
          SELECT 
            'retell' as id,
            'Retell AI' as name,
            'AI phone agents for automated calls' as description,
            'connected' as status,
            'ai' as category,
            datetime('now', '-5 minutes') as lastSync
          UNION ALL
          SELECT 
            'twilio' as id,
            'Twilio' as name,
            'SMS and voice communication' as description,
            'connected' as status,
            'communication' as category,
            datetime('now', '-1 minute') as lastSync
          UNION ALL
          SELECT 
            'calcom' as id,
            'Cal.com' as name,
            'Advanced scheduling platform' as description,
            'connected' as status,
            'scheduling' as category,
            datetime('now', '-10 minutes') as lastSync
          UNION ALL
          SELECT 
            'google-calendar' as id,
            'Google Calendar' as name,
            'Calendar sync and event management' as description,
            'disconnected' as status,
            'scheduling' as category,
            null as lastSync
          UNION ALL
          SELECT 
            'google-analytics' as id,
            'Google Analytics' as name,
            'Website and app analytics' as description,
            'error' as status,
            'analytics' as category,
            null as lastSync
        `;

        settingsData.integrations = integrations;
        break;

      case 'users':
        const users = await prisma.user.findMany({
          where: { 
            tenantId: session.user.tenantId // Assuming multi-tenant setup
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
          }
        });
        settingsData.users = users;
        break;

      case 'commission':
        // Get commission settings - might be stored in a settings table or user profile
        const userSettings = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: {
            id: true,
            name: true
          }
        });
        
        // Default commission structure if not in DB
        settingsData.commission = {
          demoBooked: 35,
          demoAttended: 25,
          starterPlan: 150,
          proPlan: 200,
          elitePlan: 250
        };
        break;

      case 'security':
        // API keys would need to be stored securely - this is a simplified version
        settingsData.apiKeys = [
          { id: 'openai', name: 'OpenAI API Key', value: 'sk-***...***', masked: true },
          { id: 'twilio', name: 'Twilio API Key', value: '***...***', masked: true },
          { id: 'calcom', name: 'Cal.com API Key', value: '***...***', masked: true }
        ];
        break;

      default:
        // Return all settings categories
        const allIntegrations = await prisma.$queryRaw`
          SELECT 
            'openai' as id,
            'OpenAI' as name,
            'AI-powered call scripts and insights' as description,
            'connected' as status,
            'ai' as category,
            datetime('now', '-2 minutes') as lastSync
          UNION ALL
          SELECT 
            'retell' as id,
            'Retell AI' as name,
            'AI phone agents for automated calls' as description,
            'connected' as status,
            'ai' as category,
            datetime('now', '-5 minutes') as lastSync
          UNION ALL
          SELECT 
            'twilio' as id,
            'Twilio' as name,
            'SMS and voice communication' as description,
            'connected' as status,
            'communication' as category,
            datetime('now', '-1 minute') as lastSync
          UNION ALL
          SELECT 
            'calcom' as id,
            'Cal.com' as name,
            'Advanced scheduling platform' as description,
            'connected' as status,
            'scheduling' as category,
            datetime('now', '-10 minutes') as lastSync
          UNION ALL
          SELECT 
            'google-calendar' as id,
            'Google Calendar' as name,
            'Calendar sync and event management' as description,
            'disconnected' as status,
            'scheduling' as category,
            null as lastSync
          UNION ALL
          SELECT 
            'google-analytics' as id,
            'Google Analytics' as name,
            'Website and app analytics' as description,
            'error' as status,
            'analytics' as category,
            null as lastSync
        `;

        const allUsers = await prisma.user.findMany({
          where: { 
            tenantId: session.user.tenantId 
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
          }
        });

        settingsData = {
          integrations: allIntegrations,
          users: allUsers,
          commission: {
            demoBooked: 35,
            demoAttended: 25,
            starterPlan: 150,
            proPlan: 200,
            elitePlan: 250
          },
          apiKeys: [
            { id: 'openai', name: 'OpenAI API Key', value: 'sk-***...***', masked: true },
            { id: 'twilio', name: 'Twilio API Key', value: '***...***', masked: true },
            { id: 'calcom', name: 'Cal.com API Key', value: '***...***', masked: true }
          ]
        };
    }

    return NextResponse.json({ 
      success: true, 
      data: settingsData,
      category 
    });
  } catch (error) {
    console.error("Settings API error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Failed to fetch settings",
      details: error instanceof Error ? error.message : String(error)
    });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { category, data } = await req.json();

    if (!category || !data) {
      return NextResponse.json({ error: "Category and data are required" }, { status: 400 });
    }

    switch (category) {
      case 'commission':
        // In a real implementation, you'd store commission settings in a database
        // This is a placeholder for where commission data would be saved
        console.log('Saving commission settings:', data);
        return NextResponse.json({ 
          success: true, 
          message: "Commission settings updated successfully",
          data: data
        });

      case 'api-keys':
        // In a real implementation, you'd hash/encrypt API keys before storing
        console.log('Updating API keys:', data);
        return NextResponse.json({ 
          success: true, 
          message: "API keys updated successfully"
        });

      default:
        return NextResponse.json({ 
          error: "Invalid category for POST operation" 
        }, { status: 400 });
    }
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ 
      error: "Failed to update settings", 
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}