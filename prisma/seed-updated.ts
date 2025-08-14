import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting to seed database with current data...');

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
        name: 'Credit',
        code: 'CRED',
      },
    }),
    prisma.documentType.create({
      data: {
        name: 'Debit',
        code: 'DEB',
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
  ]);

  console.log(`✅ Created ${documentTypes.length} document types`);

  // Create Owners
  console.log('👤 Creating owners...');
  const benjaminBarahona = await prisma.owner.create({
    data: { name: 'Benjamin Barahona' },
  });

  const virginiaFortin = await prisma.owner.create({
    data: { name: 'Virginia Fortin' },
  });

  const noraPineda = await prisma.owner.create({
    data: { name: 'Nora Pineda' },
  });

  const hectorMurcia = await prisma.owner.create({
    data: { name: 'Hector Murcia' },
  });

  const karlaNunez = await prisma.owner.create({
    data: { name: 'Karla Nuñez' },
  });

  const leslyRamos = await prisma.owner.create({
    data: { name: 'Lesly Ramos' },
  });

  const alejandroCadalso = await prisma.owner.create({
    data: { name: 'Alejandro Cadalso' },
  });

  const dorisMedina = await prisma.owner.create({
    data: { name: 'Doris Medina' },
  });

  const andreaHidalgo = await prisma.owner.create({
    data: { name: 'Andrea Hidalgo' },
  });

  const oliviaCarrasco = await prisma.owner.create({
    data: { name: 'Olivia Carrasco' },
  });

  const kevinGodoy = await prisma.owner.create({
    data: { name: 'Kevin Godoy' },
  });

  console.log(`✅ Created 11 owners`);

  // Create Condos
  console.log('🏠 Creating condos...');
  const condos = await Promise.all([
    prisma.condo.create({
      data: { code: 'H1-H', size: 96, ownerId: benjaminBarahona.id },
    }),
    prisma.condo.create({
      data: { code: 'H2-A', size: 128, ownerId: virginiaFortin.id },
    }),
    prisma.condo.create({
      data: { code: 'H2-C', size: 139, ownerId: noraPineda.id },
    }),
    prisma.condo.create({
      data: { code: 'H2-B', size: 128, ownerId: hectorMurcia.id },
    }),
    prisma.condo.create({
      data: { code: 'H2-D', size: 135, ownerId: hectorMurcia.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-A', size: 98, ownerId: karlaNunez.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-B', size: 97, ownerId: karlaNunez.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-C', size: 92, ownerId: leslyRamos.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-D', size: 96, ownerId: alejandroCadalso.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-E', size: 98, ownerId: dorisMedina.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-F', size: 97, ownerId: andreaHidalgo.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-G', size: 92, ownerId: oliviaCarrasco.id },
    }),
    prisma.condo.create({
      data: { code: 'H1-I', size: 90, ownerId: kevinGodoy.id },
    }),
  ]);

  console.log(`✅ Created ${condos.length} condos`);

  console.log('🎉 Database seeded successfully with current data!');
  console.log('\n📊 Summary:');
  console.log(`- Rates: 2 created`);
  console.log(`- Document Types: ${documentTypes.length} created`);
  console.log(`- Owners: 11 created`);
  console.log(`- Condos: ${condos.length} created`);
  
  console.log('\n🏠 Condos by owner:');
  console.log(`- Benjamin Barahona: H1-H`);
  console.log(`- Virginia Fortin: H2-A`);
  console.log(`- Nora Pineda: H2-C`);
  console.log(`- Hector Murcia: H2-B, H2-D`);
  console.log(`- Karla Nuñez: H1-A, H1-B`);
  console.log(`- Lesly Ramos: H1-C`);
  console.log(`- Alejandro Cadalso: H1-D`);
  console.log(`- Doris Medina: H1-E`);
  console.log(`- Andrea Hidalgo: H1-F`);
  console.log(`- Olivia Carrasco: H1-G`);
  console.log(`- Kevin Godoy: H1-I`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 