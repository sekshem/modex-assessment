import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Ticket Booking System API',
      version: '1.0.0',
      description: 'API documentation for the Ticket Booking System',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Slot: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            startTime: { type: 'string', format: 'date-time' },
            totalSeats: { type: 'integer' },
            seatLayout: { type: 'object' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Booking: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            slotId: { type: 'string', format: 'uuid' },
            seats: { type: 'array', items: { type: 'string' } },
            status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED'] },
            createdAt: { type: 'string', format: 'date-time' },
            expiresAt: { type: 'string', format: 'date-time', nullable: true },
            failureReason: { type: 'string', nullable: true },
          },
        },
        CreateSlotRequest: {
          type: 'object',
          required: ['name', 'startTime', 'totalSeats'],
          properties: {
            name: { type: 'string' },
            startTime: { type: 'string', format: 'date-time' },
            totalSeats: { type: 'integer', minimum: 1 },
            seatLayout: { type: 'object' },
          },
        },
        CreateBookingRequest: {
          type: 'object',
          required: ['userId', 'slotId', 'seats'],
          properties: {
            userId: { type: 'string', format: 'uuid' },
            slotId: { type: 'string', format: 'uuid' },
            seats: {
              oneOf: [
                { type: 'array', items: { type: 'string' } },
                { type: 'integer', minimum: 1 },
              ],
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            error: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                statusCode: { type: 'integer' },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

