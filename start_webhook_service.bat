#!/bin/bash
# Startup script for AI Voice Agent Webhook Listener

echo "Starting AI Voice Agent Webhook Listener..."

# Set environment variables
export CUSTOM_DASHBOARD_API=${CUSTOM_DASHBOARD_API:-"http://localhost:3000/api"}
export WEBHOOK_PORT=${WEBHOOK_PORT:-5001}

# Check if required environment variable is set
if [ -z "$DASHBOARD_INGEST_KEY" ]; then
    echo "ERROR: DASHBOARD_INGEST_KEY environment variable is required"
    echo "Please set it before running this service"
    exit 1
fi

echo "Dashboard API Endpoint: $CUSTOM_DASHBOARD_API"
echo "Webhook Port: $WEBHOOK_PORT"
echo "Dashboard Ingest Key Set: ${DASHBOARD_INGEST_KEY:0:4}..."

# Install dependencies if requirements.txt exists
if [ -f "requirements.txt" ]; then
    echo "Installing Python dependencies..."
    pip install -r requirements.txt
fi

# Start the webhook listener
echo "Starting webhook listener service..."
python custom_webhook_listener.py