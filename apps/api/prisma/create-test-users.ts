
import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import argon2 from 'argon2';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const rl = createInterface({ input, output });

async function main() {
  const company = await prisma.company.findUnique({
    where: { code: 'DEMO001' },
  });

  if (!company) {
    throw new Error('Demo company DEMO001 not found.');
  }

  const accounts = [
    { firstName: 'Demo Buyer', email: 'buyer@demo.com', roleName: 'Buyer' },
    { firstName: 'Demo Sales', email: 'sales@demo.com', roleName: 'Sales' },
  ];

  for (const account of accounts) {
    const password = await rl.question(
      `Enter a password for ${account.email}: `,
    );

    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }

    const passwordHash = await argon2.hash(password);

    const role = await prisma.role.findUnique({
      where: {
        companyId_name: {
          companyId: company.id,
          name: account.roleName,
        },
      },
    });

    if (!role) {
      throw new Error(`${account.roleName} role not found.`);
    }

    const user = await prisma.user.upsert({
      where: {
        companyId_email: {
          companyId: company.id,
          email: account.email,
        },
      },
      update: {
        firstName: account.firstName,
        passwordHash,
        isActive: true,
        isLocked: false,
      },
      create: {
        companyId: company.id,
        firstName: account.firstName,
        email: account.email,
        passwordHash,
      },
    });

    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId: role.id,
        },
      },
      update: {},
      create: {
        userId: user.id,
        roleId: role.id,
      },
    });

    console.log(`${account.roleName} user created/updated: ${account.email}`);
  }
}

main()
  .catch((error) => {
    console.error('User setup failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await prisma.$disconnect();
  });
