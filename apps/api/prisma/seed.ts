import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

// Add the database connection

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// Add the permission list

const grants = [
  {
    code: 'settings:manage',
    description: 'Manage company settings, users, roles and sequences',
  },
  {
    code: 'finance:post',
    description: 'Manage accounts, journals, posting and reversals',
  },
  {
    code: 'period:close',
    description: 'Manage fiscal years and period closing',
  },
  {
    code: 'sales:operate',
    description: 'Create and edit customers and perform sales operations',
  },
  {
    code: 'purchase:operate',
    description: 'Create and edit vendors and perform purchasing operations',
  },
  {
    code: 'master:read',
    description: 'Read customers, vendors and products',
  },
  {
    code: 'master:write',
    description: 'Create and update master data',
  },
  {
    code: 'audit:read',
    description: 'Read audit logs',
  },
];

//Add the Buyer and Sales role permissions

const roleGrants: Record<string, string[]> = {
  Buyer: [
    'purchase:operate',
    'master:read',
    'master:write',
  ],

  Sales: [
    'sales:operate',
    'master:read',
    'master:write',
  ],
};

async function main() {
  // 1. Find the demo company
  const company = await prisma.company.findUnique({
    where: { code: 'DEMO001' },
  });

  if (!company) {
    throw new Error('Demo Company DEMO001 not found.');
  }

  // 2. Create or update permissions

  for (const grant of grants) {
    await prisma.grant.upsert({
      where: { code: grant.code },
      update: { description: grant.description },
      create: grant,
    });
  }

  // 3. Create Buyer and Sales roles

  for (const roleName of Object.keys(roleGrants)) {
    const role = await prisma.role.upsert({
      where: {
        companyId_name: {
          companyId: company.id,
          name: roleName,
        },
      },
      update: { isSystem: true },
      create: {
        companyId: company.id,
        name: roleName,
        isSystem: true,
      },
    });

    // 4. Assign permissions to each role

    for (const grantCode of roleGrants[roleName]) {
      const grant = await prisma.grant.findUnique({
        where: { code: grantCode },
      });

      if (!grant) {
        throw new Error(`Permission not found: ${grantCode}`);
      }

      await prisma.roleGrant.upsert({
        where: {
          roleId_grantId: {
            roleId: role.id,
            grantId: grant.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          grantId: grant.id,
        },
      });
    }
  }

  console.log('Buyer and Sales roles seeded successfully!');
}
main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });