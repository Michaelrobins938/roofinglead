import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@forsythe.local";
  const adminName = process.env.ADMIN_NAME || "Admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: adminName,
        role: Role.ADMIN,
        password: adminHash,
      },
    });
    console.log(`Created admin: ${adminEmail} (default password set)\nIMPORTANT: Change this in Settings soon.`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // Create demo user
  const demoEmail = "demo@forsythe.local";
  const demoName = "Demo User";
  const demoPassword = "demo123";
  const demoHash = await bcrypt.hash(demoPassword, 10);

  const existingDemo = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (!existingDemo) {
    await prisma.user.create({
      data: {
        email: demoEmail,
        name: demoName,
        role: Role.USER,
        password: demoHash,
      },
    });
    console.log(`Created demo user: ${demoEmail}`);
  } else {
    console.log(`Demo user already exists: ${demoEmail}`);
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});

