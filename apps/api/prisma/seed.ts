
import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

// Phase 1 permissions
const grants = [
  {
    code: 'settings:manage',
    description:
      'Manage company settings, users, roles, taxes, currencies and sequences',
  },
  {
    code: 'finance:post',
    description: 'Manage accounts, journals, posting and reversals',
  },
  {
    code: 'period:close',
    description:
      'Manage fiscal years and period closing, locking and reopening',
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

// Phase 1 roles
const roles = [
  'Administrator',
  'Finance controller',
  'Accountant',
  'Sales',
  'Buyer',
  'Warehouse',
  'Planner',
  'Production',
  'HR',
  'Project manager',
  'Employee',
  'Auditor',
  'Read-only',
];

// Role-to-permission mapping
const roleGrants: Record<string, string[]> = {
  Administrator: [
    'settings:manage',
    'finance:post',
    'period:close',
    'sales:operate',
    'purchase:operate',
    'master:read',
    'master:write',
    'audit:read',
  ],

  'Finance controller': [
    'finance:post',
    'period:close',
    'master:read',
    'audit:read',
  ],

  Accountant: [
    'finance:post',
    'master:read',
    'master:write',
  ],

  Sales: [
    'sales:operate',
    'master:read',
    'master:write',
  ],

  Buyer: [
    'purchase:operate',
    'master:read',
    'master:write',
  ],

  Warehouse: ['master:read'],
  Planner: ['master:read'],
  Production: ['master:read'],
  HR: ['master:read'],
  'Project manager': ['master:read'],
  Employee: ['master:read'],
  Auditor: ['master:read', 'audit:read'],
  'Read-only': ['master:read'],
};

async function main() {
  // Step 1: Seed permissions
  for (const grant of grants) {
    await prisma.grant.upsert({
      where: { code: grant.code },
      update: { description: grant.description },
      create: grant,
    });
  }

  console.log('ERP permissions seeded successfully!');

  // Step 2: Find existing company
  const company = await prisma.company.findUnique({
    where: { code: 'DEMO001' },
  });

  if (!company) {
    throw new Error(
      'Demo Company not found. Please create the company first.',
    );
  }

  // Step 3: Fetch all permissions
  const grantRecords = await prisma.grant.findMany();

  const grantIds = new Map(
    grantRecords.map((grant) => [grant.code, grant.id]),
  );

  // Step 4: Create roles and assign permissions
  for (const roleName of roles) {
    const role = await prisma.role.upsert({
      where: {
        companyId_name: {
          companyId: company.id,
          name: roleName,
        },
      },
      update: {
        isSystem: true,
      },
      create: {
        companyId: company.id,
        name: roleName,
        isSystem: true,
      },
    });

    // Step 5: Link permissions to each role
    for (const grantCode of roleGrants[roleName]) {
      const grantId = grantIds.get(grantCode);

      if (!grantId) {
        throw new Error(`Permission not found: ${grantCode}`);
      }

      await prisma.roleGrant.upsert({
        where: {
          roleId_grantId: {
            roleId: role.id,
            grantId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          grantId,
        },
      });
    }
  }

  console.log('ERP roles and permissions seeded successfully!');
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
