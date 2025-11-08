"""
Custom Webhook Listener Service for AI Voice Agent Integration
===============================================================

This service acts as the endpoint for AI Voice Agent call data.
It receives the call data and forwards it to the custom dashboard's API.
"""

import os
import json
import logging
import asyncio
from datetime import datetime
from typing import Dict, Any, Optional

import aiohttp
from flask import Flask, request, jsonify
from werkzeug.exceptions import BadRequest


# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# Configuration
DASHBOARD_API_BASE = os.environ.get('CUSTOM_DASHBOARD_API', 'http://localhost:3000/api')
DASHBOARD_INGEST_KEY = os.environ.get('DASHBOARD_INGEST_KEY')
WEBHOOK_PORT = int(os.environ.get('WEBHOOK_PORT', 5001))

# Validate required environment variables
if not DASHBOARD_INGEST_KEY:
    raise ValueError("DASHBOARD_INGEST_KEY environment variable is required")


async def send_to_dashboard_api(call_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Send call data to the custom dashboard's API endpoint.
    
    Args:
        call_data: The AI call data to send
        
    Returns:
        Response from the dashboard API
    """
    url = f"{DASHBOARD_API_BASE}/ai-voice-call-webhook"
    
    headers = {
        'Authorization': f'Bearer {DASHBOARD_INGEST_KEY}',
        'Content-Type': 'application/json'
    }
    
    async with aiohttp.ClientSession() as session:
        try:
            # Retry mechanism for 5xx errors
            attempts = 0
            max_attempts = 3
            
            while attempts < max_attempts:
                try:
                    async with session.post(url, json=call_data, headers=headers) as response:
                        response_data = await response.text()
                        
                        if response.status == 200:
                            logger.info(f'Successfully sent call data to dashboard API for lead: {call_data.get("lead_name", "Unknown")}')
                            return {'status': 'success', 'data': response_data, 'status_code': response.status}
                            
                        elif response.status >= 500:
                            # Server error - retry if attempts remain
                            attempts += 1
                            if attempts < max_attempts:
                                logger.warning(f'Dashboard API returned {response.status}, attempt {attempts}/{max_attempts}. Retrying...')
                                await asyncio.sleep(2 ** attempts)  # Exponential backoff
                                continue
                            else:
                                logger.error(f'Dashboard API returned {response.status} after {max_attempts} attempts')
                                return {'status': 'error', 'data': response_data, 'status_code': response.status}
                                
                        else:
                            # Client error - don't retry
                            logger.error(f'Dashboard API returned {response.status}: {response_data}')
                            return {'status': 'error', 'data': response_data, 'status_code': response.status}
                            
                except aiohttp.ClientError as e:
                    logger.error(f'Network error sending to dashboard API: {e}')
                    attempts += 1
                    if attempts < max_attempts:
                        await asyncio.sleep(2 ** attempts)  # Exponential backoff
                        continue
                    else:
                        return {'status': 'error', 'message': str(e)}

        except Exception as e:
            logger.error(f'Unexpected error sending to dashboard API: {e}')
            return {'status': 'error', 'message': str(e)}


def validate_incoming_payload(data: Dict[str, Any]) -> bool:
    """
    Validate the incoming call data payload.
    
    Args:
        data: The incoming call data
        
    Returns:
        True if valid, False otherwise
    """
    required_fields = ['lead_name', 'lead_phone', 'outcome', 'qualification_status']
    
    for field in required_fields:
        if field not in data or data[field] is None:
            logger.error(f'Missing required field: {field}')
            return False
    
    # Additional validations
    if not isinstance(data['lead_name'], str) or len(data['lead_name'].strip()) == 0:
        logger.error('Invalid lead_name provided')
        return False
    
    if not isinstance(data['lead_phone'], str) or len(data['lead_phone'].strip()) == 0:
        logger.error('Invalid lead_phone provided')
        return False
        
    return True


@app.route('/ai_data_hook', methods=['POST'])
def handle_ai_call_data():
    """
    Main webhook endpoint that receives call data from AI Voice Agent.
    Validates input and forwards to dashboard API.
    """
    try:
        # Log incoming request
        logger.info('Received AI call data webhook request')
        
        # Parse JSON data
        if not request.is_json:
            logger.error('Request is not JSON')
            return jsonify({'error': 'Content-Type must be application/json'}), 400
            
        data = request.get_json()
        
        # Validate payload
        if not validate_incoming_payload(data):
            return jsonify({'error': 'Invalid payload - missing required fields'}), 400
        
        # Process asynchronously
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        # Send to the dashboard API
        result = loop.run_until_complete(send_to_dashboard_api(data))
        
        # Handle the result
        if result['status'] == 'success':
            return jsonify({
                'message': 'AI call data processed successfully',
                'original_data': {
                    'lead_name': data.get('lead_name'),
                    'lead_phone': data.get('lead_phone'),
                    'timestamp': datetime.utcnow().isoformat()
                }
            }), 200
        else:
            # Log the error but return 200 to prevent webhook retries from AI system
            logger.error(f'Failed to process AI call data: {result}')
            return jsonify({
                'warning': 'Data received but failed to process with dashboard. Check service logs.',
                'original_data': {
                    'lead_name': data.get('lead_name'),
                    'lead_phone': data.get('lead_phone'),
                    'timestamp': datetime.utcnow().isoformat()
                }
            }), 200  # Return 200 to prevent AI system from retrying
            
    except BadRequest:
        logger.error('Bad request - invalid JSON')
        return jsonify({'error': 'Invalid JSON format'}), 400
        
    except Exception as e:
        logger.error(f'Unexpected error in webhook handler: {e}')
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'service': 'AI Voice Agent Webhook Listener',
        'timestamp': datetime.utcnow().isoformat()
    })


@app.route('/test', methods=['POST'])
def test_endpoint():
    """Test endpoint for verification purposes."""
    data = request.get_json()
    logger.info(f'Test endpoint called with data: {data}')
    
    # Return expected API payload mapping for verification
    expected_mapping = {
        'ai_json_field_lead_name': 'db_field_name',
        'ai_json_field_lead_phone': 'db_field_phone',
        'ai_json_field_urgency_level': 'db_field_priorityTier',
        'ai_json_field_qualification_status': 'db_field_status',
        'ai_json_field_booked_appointment_time': 'db_field_scheduledAt',
        'ai_json_field_outcome': 'db_field_outcome',
        'ai_json_field_disposition': 'db_field_disposition',
        'ai_json_field_transcript': 'db_field_notes',
        'ai_json_field_summary': 'db_field_summary',
        'ai_json_field_sentiment': 'db_field_sentiment'
    }
    
    return jsonify({
        'status': 'test_received',
        'expected_field_mapping': expected_mapping,
        'received_fields': list(data.keys()) if data else []
    })


if __name__ == '__main__':
    logger.info(f'Starting AI Voice Agent Webhook Listener on port {WEBHOOK_PORT}')
    logger.info(f'Dashboard API endpoint: {DASHBOARD_API_BASE}/ai-voice-call-webhook')
    app.run(host='0.0.0.0', port=WEBHOOK_PORT, debug=False)