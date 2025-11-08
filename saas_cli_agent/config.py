import os
import json
from typing import Dict, Any
from dotenv import load_dotenv

# Load .env file from the same directory as this config file
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(env_path)

def load_config() -> Dict[str, Any]:
    """
    Load configuration from environment variables and config files
    """
    config = {
        # AWS Configuration
        'AWS_REGION': os.getenv('AWS_REGION', 'us-east-1'),
        'AWS_ACCESS_KEY_ID': os.getenv('AWS_ACCESS_KEY_ID'),
        'AWS_SECRET_ACCESS_KEY': os.getenv('AWS_SECRET_ACCESS_KEY'),
        'AWS_SESSION_TOKEN': os.getenv('AWS_SESSION_TOKEN'),
        
        # Vercel Configuration
        'VERCEL_TOKEN': os.getenv('VERCEL_TOKEN'),
        'VERCEL_PROJECT_ID': os.getenv('VERCEL_PROJECT_ID'),
        'VERCEL_ORG_ID': os.getenv('VERCEL_ORG_ID'),
        
        # Database Configuration
        'DATABASE_URL': os.getenv('DATABASE_URL'),
        'SUPABASE_URL': os.getenv('SUPABASE_URL'),
        'SUPABASE_KEY': os.getenv('SUPABASE_KEY'),
        
        # Monitoring Configuration
        'MONITORING_INTERVAL': int(os.getenv('MONITORING_INTERVAL', '30')),
        'LOG_LEVEL': os.getenv('LOG_LEVEL', 'INFO'),
        'HEALTH_CHECK_TIMEOUT': int(os.getenv('HEALTH_CHECK_TIMEOUT', '10')),
        
        # Service Configuration
        'SERVICES': {
            'messaging-service': {
                'port': int(os.getenv('MESSAGING_SERVICE_PORT', '8081')),
                'health_check': os.getenv('MESSAGING_SERVICE_HEALTH', 'http://localhost:8081/health'),
                'replicas': int(os.getenv('MESSAGING_SERVICE_REPLICAS', '1')),
                'cpu_limit': os.getenv('MESSAGING_SERVICE_CPU', '500m'),
                'memory_limit': os.getenv('MESSAGING_SERVICE_MEMORY', '512Mi')
            },
            'crm-service': {
                'port': int(os.getenv('CRM_SERVICE_PORT', '8082')),
                'health_check': os.getenv('CRM_SERVICE_HEALTH', 'http://localhost:8082/health'),
                'replicas': int(os.getenv('CRM_SERVICE_REPLICAS', '1')),
                'cpu_limit': os.getenv('CRM_SERVICE_CPU', '500m'),
                'memory_limit': os.getenv('CRM_SERVICE_MEMORY', '512Mi')
            },
            'workflow-engine': {
                'port': int(os.getenv('WORKFLOW_ENGINE_PORT', '8083')),
                'health_check': os.getenv('WORKFLOW_ENGINE_HEALTH', 'http://localhost:8083/health'),
                'replicas': int(os.getenv('WORKFLOW_ENGINE_REPLICAS', '1')),
                'cpu_limit': os.getenv('WORKFLOW_ENGINE_CPU', '500m'),
                'memory_limit': os.getenv('WORKFLOW_ENGINE_MEMORY', '512Mi')
            },
            'ai-lead-scoring': {
                'port': int(os.getenv('AI_LEAD_SCORING_PORT', '8084')),
                'health_check': os.getenv('AI_LEAD_SCORING_HEALTH', 'http://localhost:8084/health'),
                'replicas': int(os.getenv('AI_LEAD_SCORING_REPLICAS', '1')),
                'cpu_limit': os.getenv('AI_LEAD_SCORING_CPU', '1000m'),
                'memory_limit': os.getenv('AI_LEAD_SCORING_MEMORY', '1Gi')
            },
            'dynamic-deal-scoring': {
                'port': int(os.getenv('DYNAMIC_DEAL_SCORING_PORT', '8085')),
                'health_check': os.getenv('DYNAMIC_DEAL_SCORING_HEALTH', 'http://localhost:8085/health'),
                'replicas': int(os.getenv('DYNAMIC_DEAL_SCORING_REPLICAS', '1')),
                'cpu_limit': os.getenv('DYNAMIC_DEAL_SCORING_CPU', '1000m'),
                'memory_limit': os.getenv('DYNAMIC_DEAL_SCORING_MEMORY', '1Gi')
            },
            'next-best-action-engine': {
                'port': int(os.getenv('NEXT_BEST_ACTION_ENGINE_PORT', '8086')),
                'health_check': os.getenv('NEXT_BEST_ACTION_ENGINE_HEALTH', 'http://localhost:8086/health'),
                'replicas': int(os.getenv('NEXT_BEST_ACTION_ENGINE_REPLICAS', '1')),
                'cpu_limit': os.getenv('NEXT_BEST_ACTION_ENGINE_CPU', '1000m'),
                'memory_limit': os.getenv('NEXT_BEST_ACTION_ENGINE_MEMORY', '1Gi')
            },
            'anomaly-detection-service': {
                'port': int(os.getenv('ANOMALY_DETECTION_SERVICE_PORT', '8087')),
                'health_check': os.getenv('ANOMALY_DETECTION_SERVICE_HEALTH', 'http://localhost:8087/health'),
                'replicas': int(os.getenv('ANOMALY_DETECTION_SERVICE_REPLICAS', '1')),
                'cpu_limit': os.getenv('ANOMALY_DETECTION_SERVICE_CPU', '500m'),
                'memory_limit': os.getenv('ANOMALY_DETECTION_SERVICE_MEMORY', '512Mi')
            },
            'tenant-management-service': {
                'port': int(os.getenv('TENANT_MANAGEMENT_SERVICE_PORT', '8088')),
                'health_check': os.getenv('TENANT_MANAGEMENT_SERVICE_HEALTH', 'http://localhost:8088/health'),
                'replicas': int(os.getenv('TENANT_MANAGEMENT_SERVICE_REPLICAS', '1')),
                'cpu_limit': os.getenv('TENANT_MANAGEMENT_SERVICE_CPU', '500m'),
                'memory_limit': os.getenv('TENANT_MANAGEMENT_SERVICE_MEMORY', '512Mi')
            },
            'calendar-management-service': {
                'port': int(os.getenv('CALENDAR_MANAGEMENT_SERVICE_PORT', '8089')),
                'health_check': os.getenv('CALENDAR_MANAGEMENT_SERVICE_HEALTH', 'http://localhost:8089/health'),
                'replicas': int(os.getenv('CALENDAR_MANAGEMENT_SERVICE_REPLICAS', '1')),
                'cpu_limit': os.getenv('CALENDAR_MANAGEMENT_SERVICE_CPU', '500m'),
                'memory_limit': os.getenv('CALENDAR_MANAGEMENT_SERVICE_MEMORY', '512Mi')
            }
        },
        
        # Thresholds for monitoring
        'THRESHOLDS': {
            'service_uptime': float(os.getenv('SERVICE_UPTIME_THRESHOLD', '99.8')),
            'event_bus_queue_depth': int(os.getenv('EVENT_BUS_QUEUE_DEPTH_THRESHOLD', '500')),
            'api_response_latency': float(os.getenv('API_RESPONSE_LATENCY_THRESHOLD', '2.0')),
            'ai_model_drift': float(os.getenv('AI_MODEL_DRIFT_THRESHOLD', '0.05')),
            'workflow_error_rate': float(os.getenv('WORKFLOW_ERROR_RATE_THRESHOLD', '0.03'))
        },
        
        # Infrastructure configuration
        'INFRASTRUCTURE': {
            'terraform_path': os.getenv('TERRAFORM_PATH', 'terraform'),
            'aws_profile': os.getenv('AWS_PROFILE', 'default'),
            'vpc_id': os.getenv('VPC_ID'),
            'subnet_ids': os.getenv('SUBNET_IDS', '').split(',') if os.getenv('SUBNET_IDS') else [],
            'security_group_ids': os.getenv('SECURITY_GROUP_IDS', '').split(',') if os.getenv('SECURITY_GROUP_IDS') else []
        }
    }
    
    # Validate required configuration
    required_keys = [
        'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'DATABASE_URL',
        'VERCEL_TOKEN', 'VERCEL_PROJECT_ID', 'VERCEL_ORG_ID'
    ]
    
    missing_keys = [key for key in required_keys if not config.get(key)]
    if missing_keys:
        raise ValueError(f"Missing required configuration: {', '.join(missing_keys)}")
    
    return config