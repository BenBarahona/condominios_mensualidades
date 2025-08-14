import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting to seed database...');

  // Clear existing data (optional - be careful in production!)
  await prisma.document.deleteMany();
  await prisma.condo.deleteMany();
  await prisma.owner.deleteMany();
  await prisma.rate.deleteMany();
  await prisma.documentType.deleteMany();

  console.log('📦 Cleared existing data');

  // Create Rates
  console.log('💰 Creating rates...');
  const inactiveRate = await prisma.rate.create({
    data: {
      pricePerMeter: 29,
      active: false,
    },
  });

  const activeRate = await prisma.rate.create({
    data: {
      pricePerMeter: 31,
      active: true,
    },
  });

  console.log(`✅ Created rates: ${inactiveRate.id} (inactive), ${activeRate.id} (active)`);

  // Create Document Types
  console.log('📄 Creating document types...');
  const documentTypes = await Promise.all([
    prisma.documentType.create({
      data: {
        name: 'Invoice',
        code: 'INV',
      },
    }),
    prisma.documentType.create({
      data: {
        name: 'Payment',
        code: 'PAY',
      },
    }),
    prisma.documentType.create({
      data: {
        name: 'Credit',
        code: 'CRED',
      },
    }),
    prisma.documentType.create({
      data: {
        name: 'Interest',
        code: 'INT',
      },
    }),
    prisma.documentType.create({
      data: {
        name: 'Refund',
        code: 'RFN',
      },
    }),
    prisma.documentType.create({
      data: {
        name: 'Debit',
        code: 'DEB',
      },
    }),
  ]);

  console.log(`✅ Created ${documentTypes.length} document types`);

  // Create Owner
  console.log('👤 Creating owner...');
  const benjamin = await prisma.owner.create({
    data: {
      name: 'Benjamin',
    },
  });

  console.log(`✅ Created owner: ${benjamin.name} (${benjamin.id})`);

  // Create Condo
  console.log('🏠 Creating condo...');
  const condo = await prisma.condo.create({
    data: {
      code: 'H1-H',
      size: 98,
      ownerId: benjamin.id,
    },
  });

  console.log(`✅ Created condo: ${condo.code} (${condo.id}) for ${benjamin.name}`);

  console.log('🎉 Database seeded successfully!');
  console.log('\n📊 Summary:');
  console.log(`- Rates: 2 created`);
  console.log(`- Document Types: ${documentTypes.length} created`);
  console.log(`- Owners: 1 created (${benjamin.name})`);
  console.log(`- Condos: 1 created (${condo.code})`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 