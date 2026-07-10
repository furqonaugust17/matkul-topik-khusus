import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Roles to create
  const roles = [
    { name: 'SUPER_ADMIN', email: 'superadmin@eventhub.com', role: 'SUPER_ADMIN' },
    { name: 'ADMIN', email: 'admin@eventhub.com', role: 'ADMIN' },
    { name: 'ORGANIZER 1', email: 'org1@eventhub.com', role: 'ORGANIZER' },
    { name: 'ORGANIZER 2', email: 'org2@eventhub.com', role: 'ORGANIZER' },
    { name: 'CUSTOMER 1', email: 'cust1@eventhub.com', role: 'CUSTOMER' },
    { name: 'CUSTOMER 2', email: 'cust2@eventhub.com', role: 'CUSTOMER' },
    { name: 'CUSTOMER 3', email: 'cust3@eventhub.com', role: 'CUSTOMER' },
  ];

  const createdUsers = [];
  for (const u of roles) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        role: u.role as any,
        passwordHash: 'hashed_password_placeholder', // Should be properly hashed in reality
        isEmailVerified: true,
      },
    });
    createdUsers.push(user);
    console.log(`Created user: ${user.name} (${user.role})`);
  }

  // Categories
  const categories = [
    { name: 'Music' },
    { name: 'Technology' },
    { name: 'Sports' },
    { name: 'Arts' },
  ];

  const createdCategories = [];
  for (const c of categories) {
    const category = await prisma.category.upsert({
      where: { name: c.name },
      update: {},
      create: {
        name: c.name,
        description: `${c.name} events`,
      },
    });
    createdCategories.push(category);
    console.log(`Created category: ${category.name}`);
  }

  // Venues
  const venues = [
    { name: 'GBK Stadium', address: 'Jakarta', capacity: 80000 },
    { name: 'ICE BSD', address: 'Tangerang', capacity: 10000 },
    { name: 'JCC Senayan', address: 'Jakarta', capacity: 5000 },
  ];

  const createdVenues = [];
  for (const v of venues) {
    const venue = await prisma.venue.create({
      data: {
        name: v.name,
        address: v.address,
        capacity: v.capacity,
      },
    });
    createdVenues.push(venue);
    console.log(`Created venue: ${venue.name}`);
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
