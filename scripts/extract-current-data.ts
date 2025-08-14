import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function extractCurrentData() {
  try {
    console.log('📊 Extracting current database data...');

    // Fetch all current data
    const owners = await prisma.owner.findMany({
      orderBy: { createdAt: 'asc' }
    });

    const condos = await prisma.condo.findMany({
      include: { owner: true },
      orderBy: { createdAt: 'asc' }
    });

    const rates = await prisma.rate.findMany({
      orderBy: { createdAt: 'asc' }
    });

    const documentTypes = await prisma.documentType.findMany();

    console.log('\n🔍 Current Data:');
    console.log('\n👥 Owners:');
    owners.forEach(owner => {
      console.log(`  - Name: "${owner.name}"`);
    });

    console.log('\n🏠 Condos:');
    condos.forEach(condo => {
      console.log(`  - Code: "${condo.code}", Size: ${condo.size}, Owner: "${condo.owner.name}"`);
    });

    console.log('\n💰 Rates:');
    rates.forEach(rate => {
      console.log(`  - Price per meter: ${rate.pricePerMeter}, Active: ${rate.active}`);
    });

    console.log('\n📄 Document Types:');
    documentTypes.forEach(type => {
      console.log(`  - Name: "${type.name}", Code: "${type.code}"`);
    });

    return { owners, condos, rates, documentTypes };
  } catch (error) {
    console.error('❌ Error extracting data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

extractCurrentData(); 