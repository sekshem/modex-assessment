import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_URL || 'http://localhost:3000/api';
const CONCURRENT_REQUESTS = parseInt(process.env.CONCURRENT_REQUESTS || '100');
const SLOT_ID = process.env.TEST_SLOT_ID || '';
const USER_ID = process.env.TEST_USER_ID || '';

interface BookingRequest {
  userId: string;
  slotId: string;
  seats: string[];
}

interface BookingResponse {
  success: boolean;
  data: {
    bookingId: string;
    status: string;
    message: string;
    failureReason?: string;
  };
}

/**
 * Concurrency test script
 * Simulates N concurrent booking requests to test system behavior under load
 */
async function concurrencyTest() {
  if (!SLOT_ID || !USER_ID) {
    console.error('ERROR: TEST_SLOT_ID and TEST_USER_ID must be set in environment');
    console.error('Example: TEST_SLOT_ID=xxx TEST_USER_ID=yyy npm run concurrency-test');
    process.exit(1);
  }

  console.log('='.repeat(60));
  console.log('Concurrency Test - Ticket Booking System');
  console.log('='.repeat(60));
  console.log(`API URL: ${API_BASE_URL}`);
  console.log(`Concurrent Requests: ${CONCURRENT_REQUESTS}`);
  console.log(`Slot ID: ${SLOT_ID}`);
  console.log(`User ID: ${USER_ID}`);
  console.log('='.repeat(60));
  console.log();

  // Get slot details first
  try {
    const slotResponse = await axios.get(`${API_BASE_URL}/slots/${SLOT_ID}`);
    const slot = slotResponse.data.data;
    console.log(`Slot: ${slot.name}`);
    console.log(`Total Seats: ${slot.totalSeats}`);
    console.log(`Available Seats: ${slot.availableSeats}`);
    console.log();
  } catch (error: any) {
    console.error('Failed to fetch slot details:', error.message);
    process.exit(1);
  }

  // Prepare requests
  const requests: Promise<{ success: boolean; status: number; data?: any; error?: any }>[] = [];

  console.log(`Sending ${CONCURRENT_REQUESTS} concurrent booking requests...`);
  const startTime = Date.now();

  // Create concurrent requests
  for (let i = 0; i < CONCURRENT_REQUESTS; i++) {
    const requestData: BookingRequest = {
      userId: USER_ID,
      slotId: SLOT_ID,
      seats: [String((i % 10) + 1)], // Cycle through seats 1-10
    };

    const promise = axios
      .post<BookingResponse>(`${API_BASE_URL}/bookings`, requestData)
      .then((response) => ({
        success: response.data.success,
        status: response.status,
        data: response.data.data,
      }))
      .catch((error) => ({
        success: false,
        status: error.response?.status || 500,
        error: error.response?.data || error.message,
      }));

    requests.push(promise);
  }

  // Wait for all requests to complete
  const results = await Promise.allSettled(requests);
  const endTime = Date.now();
  const duration = endTime - startTime;

  // Analyze results
  const successful: any[] = [];
  const failed: any[] = [];
  const errors: any[] = [];

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      const value = result.value;
      if (value.success && value.status === 201) {
        successful.push(value);
      } else {
        failed.push(value);
      }
    } else {
      errors.push({ index, error: result.reason });
    }
  });

  // Print results
  console.log('='.repeat(60));
  console.log('Test Results');
  console.log('='.repeat(60));
  console.log(`Total Requests: ${CONCURRENT_REQUESTS}`);
  console.log(`Successful Bookings: ${successful.length}`);
  console.log(`Failed Bookings: ${failed.length}`);
  console.log(`Errors: ${errors.length}`);
  console.log(`Duration: ${duration}ms`);
  console.log(`Average Response Time: ${(duration / CONCURRENT_REQUESTS).toFixed(2)}ms`);
  console.log();

  // Status breakdown
  const statusCounts: Record<number, number> = {};
  failed.forEach((f) => {
    statusCounts[f.status] = (statusCounts[f.status] || 0) + 1;
  });

  if (Object.keys(statusCounts).length > 0) {
    console.log('Failed Request Status Codes:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  ${status}: ${count}`);
    });
    console.log();
  }

  // Verify no overbooking
  try {
    const slotResponse = await axios.get(`${API_BASE_URL}/slots/${SLOT_ID}`);
    const slot = slotResponse.data.data;
    console.log('Final Slot Status:');
    console.log(`  Available Seats: ${slot.availableSeats}`);
    console.log(`  Total Seats: ${slot.totalSeats}`);
    console.log();

    const bookedSeats = slot.totalSeats - slot.availableSeats;
    if (bookedSeats <= slot.totalSeats) {
      console.log('✅ PASS: No overbooking detected');
    } else {
      console.log('❌ FAIL: Overbooking detected!');
    }
  } catch (error: any) {
    console.error('Failed to verify final slot status:', error.message);
  }

  // Sample successful bookings
  if (successful.length > 0) {
    console.log('Sample Successful Bookings:');
    successful.slice(0, 5).forEach((s) => {
      console.log(`  Booking ID: ${s.data?.bookingId}, Status: ${s.data?.status}`);
    });
    console.log();
  }

  // Sample failed bookings
  if (failed.length > 0) {
    console.log('Sample Failed Bookings:');
    failed.slice(0, 5).forEach((f) => {
      console.log(`  Status: ${f.status}, Reason: ${f.error?.error?.message || f.error?.message || 'Unknown'}`);
    });
  }

  console.log('='.repeat(60));
}

// Run the test
concurrencyTest().catch((error) => {
  console.error('Test failed:', error);
  process.exit(1);
});

