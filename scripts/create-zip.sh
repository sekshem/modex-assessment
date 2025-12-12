#!/bin/bash

# Script to create a compressed zip of the repository
# Usage: ./scripts/create-zip.sh

set -e

REPO_NAME="ticket-booking-system"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
ZIP_NAME="${REPO_NAME}_${TIMESTAMP}.zip"

echo "📦 Creating compressed archive..."
echo ""

# Create temporary directory
TEMP_DIR=$(mktemp -d)
echo "Using temp directory: $TEMP_DIR"

# Copy repository files (excluding unnecessary files)
echo "Copying files..."
rsync -av \
  --exclude='node_modules' \
  --exclude='dist' \
  --exclude='coverage' \
  --exclude='.git' \
  --exclude='.next' \
  --exclude='.vscode' \
  --exclude='.idea' \
  --exclude='*.log' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='*.zip' \
  --exclude='postgres_data*' \
  --exclude='redis_data*' \
  --exclude='logs' \
  . "$TEMP_DIR/$REPO_NAME"

# Create zip file
echo ""
echo "Compressing..."
cd "$TEMP_DIR"
zip -r "$ZIP_NAME" "$REPO_NAME" > /dev/null

# Move zip to original directory
mv "$ZIP_NAME" "$OLDPWD"

# Cleanup
rm -rf "$TEMP_DIR"

echo ""
echo "✅ Archive created: $ZIP_NAME"
echo "📊 File size: $(du -h "$ZIP_NAME" | cut -f1)"
echo ""

