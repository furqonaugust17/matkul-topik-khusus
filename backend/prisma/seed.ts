import { PrismaClient, Role, EventStatus, OrderStatus, PaymentStatus, TicketStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding massive database...');

  // 1. Clean Database
  console.log('Cleaning existing data...');
  await prisma.notification.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.ticketType.deleteMany({});
  await prisma.event.deleteMany({});
  await prisma.venue.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Hash password
  const passwordHash = await bcrypt.hash('password123', 10);

  // 3. Create Users
  const usersData: any[] = [
    { email: 'superadmin@eventhub.com', name: 'Super Admin', role: Role.SUPER_ADMIN },
    { email: 'admin@eventhub.com', name: 'Admin', role: Role.ADMIN },
    { email: 'org1@eventhub.com', name: 'Organizer Alpha', role: Role.ORGANIZER },
    { email: 'org2@eventhub.com', name: 'Organizer Beta', role: Role.ORGANIZER },
    { email: 'org3@eventhub.com', name: 'Organizer Gamma', role: Role.ORGANIZER },
  ];

  // Add 10 customers
  for (let i = 1; i <= 10; i++) {
    usersData.push({
      email: `cust${i}@eventhub.com`,
      name: `Customer ${i}`,
      role: Role.CUSTOMER
    });
  }

  const users: Record<string, any> = {};
  for (const u of usersData) {
    const user = await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        role: u.role,
        passwordHash,
        isEmailVerified: true,
      },
    });
    users[u.email] = user;
  }
  console.log(`Created ${Object.keys(users).length} users.`);

  // 4. Create Categories
  const categoriesData = ['Music', 'Technology', 'Sports', 'Arts', 'Business', 'Education', 'Food & Drink', 'Health', 'Fashion', 'Comedy'];
  const categories: Record<string, any> = {};
  for (const c of categoriesData) {
    const cat = await prisma.category.create({
      data: { name: c, description: `All about ${c} events` },
    });
    categories[cat.name] = cat;
  }
  console.log(`Created ${categoriesData.length} categories.`);

  // 5. Create Venues
  const venuesData = [
    { name: 'GBK Stadium', address: 'Jakarta', capacity: 80000 },
    { name: 'ICE BSD', address: 'Tangerang', capacity: 10000 },
    { name: 'JCC Senayan', address: 'Jakarta', capacity: 5000 },
    { name: 'JIExpo Kemayoran', address: 'Jakarta', capacity: 15000 },
    { name: 'Sentul International Convention Center', address: 'Bogor', capacity: 12000 },
    { name: 'Balai Sarbini', address: 'Jakarta', capacity: 1300 },
    { name: 'Tennis Indoor Senayan', address: 'Jakarta', capacity: 4000 },
    { name: 'Ecovention Ancol', address: 'Jakarta', capacity: 4500 },
    { name: 'Jakarta International Stadium', address: 'Jakarta', capacity: 82000 },
    { name: 'Virtual Event Room A', address: 'Online', capacity: 100000 },
    { name: 'Virtual Event Room B', address: 'Online', capacity: 100000 },
  ];
  const venues: any[] = [];
  for (const v of venuesData) {
    const venue = await prisma.venue.create({ data: v });
    venues.push(venue);
  }
  console.log(`Created ${venues.length} venues.`);

  // 6. Create Events
  const now = new Date();
  
  // Helper to random dates
  const getRandomDate = (daysOffset: number) => {
    return new Date(now.getTime() + daysOffset * 24 * 60 * 60 * 1000);
  };

  const getRandomItem = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
  const organizers = Object.values(users).filter(u => u.role === Role.ORGANIZER);
  const categoryValues = Object.values(categories);

  const eventTemplates = [
    { title: 'Tech Summit 2026', desc: 'The biggest technology conference in Indonesia.', img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87' },
    { title: 'Jakarta Music Festival', desc: 'A spectacular music festival featuring top artists.', img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea' },
    { title: 'Startup Pitching Virtual', desc: 'Online startup pitching event.', img: 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7' },
    { title: 'Past Arts Exhibition', desc: 'An exhibition of local arts.', img: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b' },
    { title: 'Marathon 2026', desc: 'City marathon for everyone.', img: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5' },
    { title: 'Food & Beverage Expo', desc: 'Taste the best culinary delights.', img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1' },
    { title: 'Fashion Week', desc: 'Latest trends in fashion.', img: 'https://images.unsplash.com/photo-1509631179647-0177331693ae' },
    { title: 'Stand Up Comedy Night', desc: 'Laugh out loud with top comedians.', img: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca' },
    { title: 'Health & Wellness Seminar', desc: 'Learn about a healthy lifestyle.', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b' },
    { title: 'Crypto Blockchain Summit', desc: 'Dive into the future of money.', img: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d' },
    { title: 'Esports Championship', desc: 'The grand finals of the biggest esports tournament.', img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e' },
    { title: 'Indie Rock Concert', desc: 'Enjoy music from the best local indie bands.', img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7' },
    { title: 'Real Estate Expo', desc: 'Find your dream property.', img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa' },
    { title: 'Educational Fair 2026', desc: 'Explore university programs worldwide.', img: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1' },
    { title: 'Culinary Masterclass', desc: 'Learn cooking from a Michelin star chef.', img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c' },
  ];

  const createdEvents = [];
  for (let i = 0; i < 20; i++) {
    const template = eventTemplates[i % eventTemplates.length];
    const isPast = i % 4 === 0;
    const isDraft = i % 5 === 0;
    
    const startDate = isPast ? getRandomDate(-30 + (i % 10)) : getRandomDate(5 + (i * 3));
    const endDate = new Date(startDate.getTime() + (1 + (i % 3)) * 24 * 60 * 60 * 1000);
    
    let status: EventStatus = EventStatus.PUBLISHED;
    if (isDraft) status = EventStatus.DRAFT;
    if (isPast && !isDraft) status = EventStatus.PUBLISHED; // Keeps it published but in the past

    const event = await prisma.event.create({
      data: {
        title: `${template.title} ${i > eventTemplates.length - 1 ? `Edition ${i}` : ''}`.trim(),
        description: template.desc,
        status,
        startDate,
        endDate,
        imageUrl: template.img,
        organizerId: getRandomItem(organizers).id,
        categoryId: getRandomItem(categoryValues).id,
        venueId: getRandomItem(venues).id,
        ticketTypes: {
          create: [
            { name: 'Early Bird', price: 100000 + (i * 10000), stockTotal: 500, stockAvailable: 500 },
            { name: 'Regular', price: 150000 + (i * 10000), stockTotal: 1000, stockAvailable: 1000 },
            { name: 'VIP', price: 500000 + (i * 10000), stockTotal: 100, stockAvailable: 100 },
          ]
        }
      },
      include: {
        ticketTypes: true
      }
    });
    createdEvents.push(event);
  }
  console.log(`Created ${createdEvents.length} events with ticket types.`);

  // 7. Create Orders
  let orderCount = 0;
  const customers = Object.values(users).filter(u => u.role === Role.CUSTOMER);

  for (const customer of customers) {
    // Each customer makes 2-4 orders
    const numOrders = 2 + Math.floor(Math.random() * 3);
    
    for (let i = 0; i < numOrders; i++) {
      const event = getRandomItem(createdEvents);
      const ticketType = getRandomItem(event.ticketTypes);
      const qty = 1 + Math.floor(Math.random() * 4); // 1 to 4 tickets
      
      // Determine Order Status
      const statuses = [OrderStatus.PAID, OrderStatus.PAID, OrderStatus.PAID, OrderStatus.PENDING, OrderStatus.CANCELLED, OrderStatus.EXPIRED];
      const status = getRandomItem(statuses);

      // Deduct stock if Paid or Pending
      if ((status === OrderStatus.PAID || status === OrderStatus.PENDING) && ticketType.stockAvailable >= qty) {
        await prisma.ticketType.update({
          where: { id: ticketType.id },
          data: { stockAvailable: ticketType.stockAvailable - qty }
        });
      } else if (status === OrderStatus.PAID || status === OrderStatus.PENDING) {
        continue; // Skip if no stock
      }

      const order = await prisma.order.create({
        data: {
          userId: customer.id,
          status: status,
          totalAmount: Number(ticketType.price) * qty,
          expiresAt: new Date(now.getTime() + 15 * 60000), // 15 mins
          orderItems: {
            create: [
              {
                ticketTypeId: ticketType.id,
                qty: qty,
                price: ticketType.price
              }
            ]
          }
        },
        include: {
          orderItems: true
        }
      });
      orderCount++;

      if (status === OrderStatus.PAID) {
        // Create Payment
        await prisma.payment.create({
          data: {
            orderId: order.id,
            status: PaymentStatus.SUCCESS,
            method: getRandomItem(['CREDIT_CARD', 'BANK_TRANSFER', 'E_WALLET']),
            idempotencyKey: uuidv4(),
            paidAt: new Date()
          }
        });

        // Create Tickets
        for (let j = 0; j < qty; j++) {
          await prisma.ticket.create({
            data: {
              orderItemId: order.orderItems[0].id,
              qrToken: uuidv4(),
              status: Math.random() > 0.8 ? TicketStatus.USED : TicketStatus.ISSUED,
            }
          });
        }
      } else if (status === OrderStatus.PENDING) {
        // Pending Payment
        await prisma.payment.create({
          data: {
            orderId: order.id,
            status: PaymentStatus.PENDING,
            method: 'VIRTUAL_ACCOUNT',
            idempotencyKey: uuidv4(),
          }
        });
      } else if (status === OrderStatus.CANCELLED || status === OrderStatus.EXPIRED) {
        // Failed Payment
        await prisma.payment.create({
          data: {
            orderId: order.id,
            status: PaymentStatus.FAILED,
            method: 'CREDIT_CARD',
            idempotencyKey: uuidv4(),
          }
        });
      }
    }
  }

  console.log(`Created ${orderCount} orders with associated payments and tickets.`);
  console.log('Massive seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
