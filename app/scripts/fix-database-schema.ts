import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixDatabaseSchema() {
  try {
    console.log('🔧 Fixing database schema...');

    // Create LeaderboardEntry table
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS "LeaderboardEntry" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "period" TEXT NOT NULL,
        "periodStart" DATETIME NOT NULL,
        "totalCalls" INTEGER NOT NULL DEFAULT 0,
        "totalConnects" INTEGER NOT NULL DEFAULT 0,
        "totalDemos" INTEGER NOT NULL DEFAULT 0,
        "totalCloses" INTEGER NOT NULL DEFAULT 0,
        "totalRevenue" INTEGER NOT NULL DEFAULT 0,
        "connectRate" REAL,
        "conversionRate" REAL,
        "lastUpdated" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create unique index for LeaderboardEntry
    await prisma.$executeRaw`
      CREATE UNIQUE INDEX IF NOT EXISTS "LeaderboardEntry_userId_period_periodStart_key" 
      ON "LeaderboardEntry"("userId", "period", "periodStart")
    `;

    // Create performance index for LeaderboardEntry
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "LeaderboardEntry_period_periodStart_totalRevenue_idx" 
      ON "LeaderboardEntry"("period", "periodStart", "totalRevenue")
    `;

    // Add missing columns to Account table
    await prisma.$executeRaw`
      ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "conversionProbability" REAL
    `;
    
    await prisma.$executeRaw`
      ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "lastRolloverDate" DATETIME
    `;
    
    await prisma.$executeRaw`
      ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "prospectTier" TEXT
    `;
    
    await prisma.$executeRaw`
      ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "serviceType" TEXT
    `;
    
    await prisma.$executeRaw`
      ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "ticketValue" INTEGER
    `;

    // Add missing columns to User table
    await prisma.$executeRaw`
      ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleAccessToken" TEXT
    `;
    
    await prisma.$executeRaw`
      ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleRefreshToken" TEXT
    `;
    
    await prisma.$executeRaw`
      ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleTokenExpiry" DATETIME
    `;

    // Create indexes for Account table
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "Account_serviceType_idx" ON "Account"("serviceType")
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "Account_prospectTier_idx" ON "Account"("prospectTier")
    `;
    
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "Account_ticketValue_conversionProbability_idx" 
      ON "Account"("ticketValue", "conversionProbability")
    `;

    console.log('✅ Database schema fixed successfully!');
    console.log('📊 LeaderboardEntry table created');
    console.log('🔧 Account and User tables updated with missing columns');
    console.log('📈 Performance indexes created');

  } catch (error) {
    console.error('❌ Error fixing database schema:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the fix
fixDatabaseSchema()
  .then(() => {
    console.log('🎉 Database schema fix completed!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Database schema fix failed:', error);
    process.exit(1);
  });









