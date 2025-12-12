import { test, expect } from '@playwright/test';

test.describe('Booking Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('happy path: user can book seats', async ({ page }) => {
    // Step 1: View available slots
    await expect(page.locator('h1')).toContainText('Available Shows');
    
    // Wait for slots to load
    const slotCard = page.locator('.slot-card').first();
    await expect(slotCard).toBeVisible();
    
    // Step 2: Click on a slot
    await slotCard.click();
    await page.waitForURL(/\/booking\/.*/);
    
    // Step 3: Verify booking page loaded
    await expect(page.locator('h1')).toBeVisible();
    
    // Step 4: Login (mock)
    const loginButton = page.locator('text=Login').first();
    if (await loginButton.isVisible()) {
      await loginButton.click();
      // Mock login - in real test, would fill form
      // For demo, assuming already logged in or auto-login
    }
    
    // Step 5: Select seats
    const availableSeat = page.locator('.seat.available').first();
    await expect(availableSeat).toBeVisible();
    
    // Click first available seat
    await availableSeat.click();
    await expect(availableSeat).toHaveClass(/selected/);
    
    // Step 6: Submit booking
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeEnabled();
    await submitButton.click();
    
    // Step 7: Verify booking confirmation
    await expect(page.locator('.booking-status')).toBeVisible();
    await expect(page.locator('.booking-status')).toContainText(/Confirmed|Pending/i);
  });

  test('concurrency conflict: prevents overbooking', async ({ page, context }) => {
    // Navigate to booking page
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const slotCard = page.locator('.slot-card').first();
    await slotCard.click();
    await page.waitForURL(/\/booking\/.*/);
    
    // Get slot ID from URL
    const url = page.url();
    const slotId = url.split('/booking/')[1];
    
    // Get available seat number
    const availableSeat = page.locator('.seat.available').first();
    const seatNumber = await availableSeat.textContent();
    
    // Login
    const loginButton = page.locator('text=Login').first();
    if (await loginButton.isVisible()) {
      await loginButton.click();
    }
    
    // Create multiple tabs/windows to simulate concurrent bookings
    const tabs = await Promise.all([
      context.newPage(),
      context.newPage(),
      context.newPage(),
    ]);
    
    // Navigate all tabs to booking page
    await Promise.all(
      tabs.map(tab => tab.goto(`/booking/${slotId}`))
    );
    
    // Wait for all pages to load
    await Promise.all(
      tabs.map(tab => tab.waitForLoadState('networkidle'))
    );
    
    // Try to book the same seat from multiple tabs simultaneously
    const bookingPromises = tabs.map(async (tab) => {
      // Select the same seat
      const seat = tab.locator(`.seat.available:has-text("${seatNumber}")`).first();
      if (await seat.isVisible()) {
        await seat.click();
        
        // Submit booking
        const submitButton = tab.locator('button[type="submit"]');
        await submitButton.click();
        
        // Wait for response
        await tab.waitForTimeout(2000);
        
        // Check result
        const status = await tab.locator('.booking-status, .error').textContent();
        return status;
      }
      return null;
    });
    
    const results = await Promise.all(bookingPromises);
    
    // Verify only one booking succeeded
    const confirmed = results.filter(r => r && /confirmed/i.test(r));
    expect(confirmed.length).toBeLessThanOrEqual(1);
    
    // Clean up
    await Promise.all(tabs.map(tab => tab.close()));
  });

  test('keyboard navigation: can select seats with keyboard', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const slotCard = page.locator('.slot-card').first();
    await slotCard.click();
    await page.waitForURL(/\/booking\/.*/);
    
    // Find first available seat
    const firstSeat = page.locator('.seat.available[tabindex="0"]').first();
    await expect(firstSeat).toBeVisible();
    
    // Focus on seat
    await firstSeat.focus();
    
    // Press Enter to select
    await firstSeat.press('Enter');
    await expect(firstSeat).toHaveClass(/selected/);
    
    // Press Space to deselect
    await firstSeat.press(' ');
    await expect(firstSeat).not.toHaveClass(/selected/);
  });

  test('accessibility: seat grid has proper ARIA attributes', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const slotCard = page.locator('.slot-card').first();
    await slotCard.click();
    await page.waitForURL(/\/booking\/.*/);
    
    // Check ARIA attributes on seats
    const availableSeat = page.locator('.seat.available').first();
    await expect(availableSeat).toHaveAttribute('role', 'button');
    await expect(availableSeat).toHaveAttribute('aria-label');
    await expect(availableSeat).toHaveAttribute('tabindex', '0');
  });
});

