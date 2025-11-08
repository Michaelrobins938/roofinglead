#!/bin/bash

echo "Starting LangGraph ReAct Agent Server..."
echo ""

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed or not in PATH"
    exit 1
fi

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install/upgrade dependencies
echo "Installing dependencies..."
pip install -q --upgrade pip
pip install -q -r requirements.txt

# Check for API key
if [ -z "$GEMINI_API_KEY" ]; then
    echo "WARNING: GEMINI_API_KEY environment variable not set"
    echo "Please set it before running the server"
    echo ""
fi

# Start the server
echo "Starting server on http://localhost:8000..."
echo "Press Ctrl+C to stop"
echo ""
python3 api_server.py

