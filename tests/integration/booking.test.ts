import request from 'supertest';
import app from '../../src/index';
import prisma from '../../src/config/database';

describe('Booking API Integration Tests', () => {
  let testUserId: string;
  let testSlotId: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        name: 'Test User',
        email: 'test@example.com',
      },
    });
    testUserId = user.id;

    // Create test slot
    const slot = await prisma.slot.create({
      data: {
        name: 'Test Show',
        startTime: new Date(Date.now() + 86400000), // Tomorrow
        totalSeats: 10,
      },
    });
    testSlotId = slot.id;

    // Create seats
    await prisma.seat.createMany({
      data: Array.from({ length: 10 }, (_, i) => ({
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

  describe('POST /api/bookings', () => {
    it('should create a booking successfully', async () => {
      const response = await request(app)
        .post('/api/bookings')
        .send({
          userId: testUserId,
          slotId: testSlotId,
          seats: ['1', '2'],
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('CONFIRMED');
      expect(response.body.data.bookingId).toBeDefined();
    });

    it('should fail when seats are already booked', async () => {
      // First booking
      await request(app)
        .post('/api/bookings')
        .send({
          userId: testUserId,
          slotId: testSlotId,
          seats: ['3'],
        });

      // Second booking for same seat
      const response = await request(app)
        .post('/api/bookings')
        .send({
          userId: testUserId,
          slotId: testSlotId,
          seats: ['3'],
        })
        .expect(409);

      expect(response.body.success).toBe(false);
    });

    it('should validate input', async () => {
      const response = await request(app)
        .post('/api/bookings')
        .send({
          userId: 'invalid-uuid',
          slotId: testSlotId,
          seats: ['1'],
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/bookings/:id', () => {
    it('should return booking details', async () => {
      // Create a booking first
      const createResponse = await request(app)
        .post('/api/bookings')
        .send({
          userId: testUserId,
          slotId: testSlotId,
          seats: ['4'],
        });

      const bookingId = createResponse.body.data.bookingId;

      const response = await request(app)
        .get(`/api/bookings/${bookingId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(bookingId);
    });

    it('should return 404 for non-existent booking', async () => {
      await request(app)
        .get('/api/bookings/non-existent-id')
        .expect(404);
    });
  });
});

