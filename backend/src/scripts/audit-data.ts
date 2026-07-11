import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function auditStock() {
  console.log('--- Starting Data Consistency Audit ---');
  let issuesFound = 0;

  const ticketTypes = await prisma.ticketType.findMany({
    include: {
      orderItems: {
        include: {
          order: true,
        },
      },
    },
  });

  for (const tt of ticketTypes) {
    let soldQty = 0;
    
    for (const item of tt.orderItems) {
      if (item.order.status === 'PENDING' || item.order.status === 'PAID') {
        soldQty += item.qty;
      }
    }

    if (tt.stockTotal !== tt.stockAvailable + soldQty) {
      console.error(`\n[!] Inconsistency found in TicketType: ${tt.id}`);
      console.error(`    Event ID: ${tt.eventId}`);
      console.error(`    Name: ${tt.name}`);
      console.error(`    Stock Total: ${tt.stockTotal}`);
      console.error(`    Stock Available: ${tt.stockAvailable}`);
      console.error(`    Held/Sold Qty: ${soldQty}`);
      console.error(`    Expected Stock Available: ${tt.stockTotal - soldQty}`);
      issuesFound++;
    }
  }

  console.log(`\n--- Audit Completed with ${issuesFound} issues ---`);
  
  if (issuesFound > 0) {
    process.exit(1);
  }
}

auditStock()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
