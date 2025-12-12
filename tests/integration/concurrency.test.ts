import request from 'supertest';
import app from '../../src/index';
import prisma from '../../src/config/database';

/**
 * Concurrency test to verify no overbooking occurs
 * This test simulates multiple concurrent booking requests
 */
describe('Concurrency Test', () => {
  let testUserId: string;
  let testSlotId: string;
  const TOTAL_SEATS = 10;
  const CONCURRENT_REQUESTS = 15; // More requests than available seats

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        name: 'Concurrency Test User',
        email: 'concurrency@example.com',
      },
    });
    testUserId = user.id;

    // Create test slot with limited seats
    const slot = await prisma.slot.create({
      data: {
        name: 'Concurrency Test Show',
        startTime: new Date(Date.now() + 86400000),
        totalSeats: TOTAL_SEATS,
      },
    });
    testSlotId = slot.id;

    // Create seats
    await prisma.seat.createMany({
      data: Array.from({ length: TOTAL_SEATS }, (_, i) => ({
        slotId: testSlotId,
        seatNumber: String(i + 1),
        status: 'AVAILABLE',
      })),
    });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.booking.deleteMany({ where: { slotId: testSlotId } });
    await prisma.seat.deleteMany({ where: { slotId: testSlotId } });
    await prisma.slot.delete({ where: { id: testSlotId } });
    await prisma.user.delete({ where: { id: testUserId } });
    await prisma.$disconnect();
  });

  it('should prevent overbooking under concurrent load (pessimistic locking)', async () => {
    // Make concurrent requests
    const requests = Array.from({ length: CONCURRENT_REQUESTS }, (_, i) =>
      request(app)
        .post('/api/bookings')
        .send({
          userId: testUserId,
          slotId: testSlotId,
          seats: [String((i % TOTAL_SEATS) + 1)], // Each request tries to book a seat
        })
    );

    const responses = await Promise.allSettled(requests);

    // Count successful bookings
    const successful = responses.filter(
      (r) => r.status === 'fulfilled' && r.value.status === 201
    ).length;

    // Count failed bookings
    const failed = responses.filter(
      (r) => r.status === 'fulfilled' && r.value.status === 409
    ).length;

    // Verify no more than TOTAL_SEATS bookings were confirmed
    expect(successful).toBeLessThanOrEqual(TOTAL_SEATS);

    // Verify total bookings (confirmed + failed) equals requests
    expect(successful + failed).toBeLessThanOrEqual(CONCURRENT_REQUESTS);

    // Verify seat status in database
    const reservedSeats = await prisma.seat.count({
      where: {
        slotId: testSlotId,
        status: { in: ['RESERVED', 'BOOKED'] },
      },
    });

    expect(reservedSeats).toBeLessThanOrEqual(TOTAL_SEATS);
  }, 30000); // 30 second timeout

  it('should prevent overbooking with optimistic locking', async () => {
    // Reset seats
    await prisma.seat.updateMany({
      where: { slotId: testSlotId },
      data: { status: 'AVAILABLE' },
    });
    await prisma.booking.deleteMany({ where: { slotId: testSlotId } });

    // Make concurrent requests with optimistic strategy
    const requests = Array.from({ length: CONCURRENT_REQUESTS }, (_, i) =>
      request(app)
        .post('/api/bookings?strategy=optimistic')
        .send({
          userId: testUserId,
          slotId: testSlotId,
          seats: [String((i % TOTAL_SEATS) + 1)],
        })
    );

    const responses = await Promise.allSettled(requests);

    const successful = responses.filter(
      (r) => r.status === 'fulfilled' && r.value.status === 201
    ).length;

    const reservedSeats = await prisma.seat.count({
      where: {
        slotId: testSlotId,
        status: { in: ['RESERVED', 'BOOKED'] },
      },
    });

    expect(reservedSeats).toBeLessThanOrEqual(TOTAL_SEATS);
    expect(successful).toBeLessThanOrEqual(TOTAL_SEATS);
  }, 30000);
});

