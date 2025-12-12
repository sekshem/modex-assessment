#!/bin/bash

# Single command demo script
# Usage: ./scripts/demo.sh

set -e

echo "🎫 Ticket Booking System - Demo Setup"
echo "======================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

echo "📦 Starting services..."
docker-compose -f docker-compose.demo.yml up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

echo ""
echo "✅ Services started!"
echo ""
echo "📍 Access the application:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:3000"
echo "   API Docs: http://localhost:3000/api-docs"
echo ""
echo "📊 View logs:"
echo "   docker-compose -f docker-compose.demo.yml logs -f"
echo ""
echo "🛑 Stop services:"
echo "   docker-compose -f docker-compose.demo.yml down"
echo ""

