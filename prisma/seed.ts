import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create users
  const user1 = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john@example.com',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'jane@example.com' },
    update: {},
    create: {
      name: 'Jane Smith',
      email: 'jane@example.com',
    },
  });

  console.log('Created users:', { user1: user1.id, user2: user2.id });

  // Create slots/shows
  const slot1 = await prisma.slot.create({
    data: {
      name: 'Concert: Rock Night',
      startTime: new Date(Date.now() + 86400000), // Tomorrow
      totalSeats: 50,
      seatLayout: {
        rows: 5,
        cols: 10,
        seats: Array.from({ length: 50 }, (_, i) => ({
          number: String(i + 1),
          row: Math.floor(i / 10) + 1,
          col: (i % 10) + 1,
        })),
      },
    },
  });

  const slot2 = await prisma.slot.create({
    data: {
      name: 'Movie: Action Thriller',
      startTime: new Date(Date.now() + 172800000), // Day after tomorrow
      totalSeats: 100,
    },
  });

  const slot3 = await prisma.slot.create({
    data: {
      name: 'Doctor Appointment - Dr. Smith',
      startTime: new Date(Date.now() + 3600000), // 1 hour from now
      totalSeats: 1, // Single appointment slot
    },
  });

  console.log('Created slots:', { slot1: slot1.id, slot2: slot2.id, slot3: slot3.id });

  // Create seats for slot1
  await prisma.seat.createMany({
    data: Array.from({ length: 50 }, (_, i) => ({
      slotId: slot1.id,
      seatNumber: String(i + 1),
      status: 'AVAILABLE',
    })),
  });

  // Create seats for slot2
  await prisma.seat.createMany({
    data: Array.from({ length: 100 }, (_, i) => ({
      slotId: slot2.id,
      seatNumber: String(i + 1),
      status: 'AVAILABLE',
    })),
  });

  // Create seat for slot3 (doctor appointment)
  await prisma.seat.create({
    data: {
      slotId: slot3.id,
      seatNumber: '1',
      status: 'AVAILABLE',
    },
  });

  console.log('Created seats for all slots');

  // Create a sample booking
  const booking = await prisma.booking.create({
    data: {
      userId: user1.id,
      slotId: slot1.id,
      seats: ['1', '2', '3'],
      status: 'CONFIRMED',
    },
  });

  // Mark those seats as reserved
  await prisma.seat.updateMany({
    where: {
      slotId: slot1.id,
      seatNumber: { in: ['1', '2', '3'] },
    },
    data: { status: 'RESERVED' },
  });

  console.log('Created sample booking:', booking.id);
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

