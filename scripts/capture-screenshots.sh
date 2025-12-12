#!/bin/bash

# Script to capture a sequence of screenshots for documentation
# Usage: ./scripts/capture-screenshots.sh

OUTPUT_DIR="docs/screenshots"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$OUTPUT_DIR"

echo "Screenshot capture script"
echo "Press Enter to capture each screenshot..."
echo ""

# Screenshot 1: Home page
echo "1. Navigate to home page, then press Enter..."
read -r
if command -v import &> /dev/null; then
    import -window root "$OUTPUT_DIR/01_home_${TIMESTAMP}.png"
elif command -v screencapture &> /dev/null; then
    screencapture "$OUTPUT_DIR/01_home_${TIMESTAMP}.png"
else
    echo "No screenshot tool found. Please take screenshots manually."
fi

# Screenshot 2: Booking page
echo "2. Navigate to booking page, then press Enter..."
read -r
if command -v import &> /dev/null; then
    import -window root "$OUTPUT_DIR/02_booking_${TIMESTAMP}.png"
elif command -v screencapture &> /dev/null; then
    screencapture "$OUTPUT_DIR/02_booking_${TIMESTAMP}.png"
fi

# Screenshot 3: Seat selection
echo "3. Select some seats, then press Enter..."
read -r
if command -v import &> /dev/null; then
    import -window root "$OUTPUT_DIR/03_seat_selection_${TIMESTAMP}.png"
elif command -v screencapture &> /dev/null; then
    screencapture "$OUTPUT_DIR/03_seat_selection_${TIMESTAMP}.png"
fi

# Screenshot 4: Booking confirmation
echo "4. Complete booking, then press Enter..."
read -r
if command -v import &> /dev/null; then
    import -window root "$OUTPUT_DIR/04_confirmation_${TIMESTAMP}.png"
elif command -v screencapture &> /dev/null; then
    screencapture "$OUTPUT_DIR/04_confirmation_${TIMESTAMP}.png"
fi

echo ""
echo "Screenshots saved to: $OUTPUT_DIR"
echo "Files:"
ls -lh "$OUTPUT_DIR"/*"${TIMESTAMP}"*.png

