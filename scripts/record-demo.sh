#!/bin/bash

# Script to record demo GIFs using peek or ffmpeg
# Usage: ./scripts/record-demo.sh [feature-name]

FEATURE=${1:-"demo"}
OUTPUT_DIR="docs/demos"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Create output directory
mkdir -p "$OUTPUT_DIR"

echo "Recording demo: $FEATURE"
echo "Output directory: $OUTPUT_DIR"

# Check if peek is available
if command -v peek &> /dev/null; then
    echo "Using peek to record..."
    peek --gif-delay=100 --gif-duration=10 --gif-fps=15 \
         --output="$OUTPUT_DIR/${FEATURE}_${TIMESTAMP}.gif"
elif command -v ffmpeg &> /dev/null; then
    echo "Using ffmpeg to record..."
    echo "Select the window to record, then press Enter..."
    read -r
    
    # Get window ID (requires xdotool on Linux)
    if command -v xdotool &> /dev/null; then
        WINDOW_ID=$(xdotool selectwindow)
        ffmpeg -f x11grab -s 1920x1080 -i :0.0+0,0 \
               -t 10 -r 15 \
               -vf "fps=15,scale=800:-1:flags=lanczos" \
               "$OUTPUT_DIR/${FEATURE}_${TIMESTAMP}.gif"
    else
        echo "xdotool not found. Recording full screen..."
        ffmpeg -f x11grab -s 1920x1080 -i :0.0 \
               -t 10 -r 15 \
               -vf "fps=15,scale=800:-1:flags=lanczos" \
               "$OUTPUT_DIR/${FEATURE}_${TIMESTAMP}.gif"
    fi
else
    echo "Error: Neither peek nor ffmpeg found."
    echo "Please install one of them:"
    echo "  - peek: sudo apt install peek (Linux)"
    echo "  - ffmpeg: https://ffmpeg.org/download.html"
    exit 1
fi

echo "Demo recorded: $OUTPUT_DIR/${FEATURE}_${TIMESTAMP}.gif"

