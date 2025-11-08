import asyncio
import aiohttp
import time
from typing import Dict, List, Tuple
from saas_cli_agent.logger import setup_logger

logger = setup_logger()

class HealthChecker:
    def __init__(self, config):
        self.config = config
        self.timeout = config.get('HEALTH_CHECK_TIMEOUT', 10)
        
    async def check_service_health(self, service_name: str, health_url: str) -> Tuple[bool, dict]:
        """
        Check the health of a service
        """
        try:
            start_time = time.time()
            async with aiohttp.ClientSession() as session:
                async with session.get(health_url, timeout=aiohttp.ClientTimeout(total=self.timeout)) as response:
                    response_time = time.time() - start_time
                    status_code = response.status
                    
                    if status_code == 200:
                        try:
                            health_data = await response.json()
                        except:
                            health_data = {}
                        
                        is_healthy = health_data.get('status', 'unknown') == 'healthy'
                        
                        return is_healthy, {
                            'status_code': status_code,
                            'response_time': response_time,
                            'health_data': health_data,
                            'service_name': service_name
                        }
                    else:
                        return False, {
                            'status_code': status_code,
                            'response_time': response_time,
                            'error': f'Non-200 status code: {status_code}',
                            'service_name': service_name
                        }
        except asyncio.TimeoutError:
            logger.error(f"Health check timeout for {service_name} at {health_url}")
            return False, {
                'error': f'Timeout after {self.timeout}s',
                'service_name': service_name
            }
        except Exception as e:
            logger.error(f"Health check failed for {service_name}: {str(e)}")
            return False, {
                'error': str(e),
                'service_name': service_name
            }
    
    async def check_all_services(self) -> Dict[str, Tuple[bool, dict]]:
        """
        Check health of all services concurrently
        """
        tasks = []
        for service_name, service_config in self.config['SERVICES'].items():
            health_url = service_config.get('health_check')
            if health_url:
                task = self.check_service_health(service_name, health_url)
                tasks.append((service_name, task))
        
        results = {}
        for service_name, task in tasks:
            try:
                is_healthy, details = await task
                results[service_name] = (is_healthy, details)
            except Exception as e:
                logger.error(f"Error checking health for {service_name}: {str(e)}")
                results[service_name] = (False, {
                    'error': str(e),
                    'service_name': service_name
                })
        
        return results
    
    async def get_service_metrics(self) -> Dict[str, dict]:
        """
        Get metrics from services that support metrics endpoints
        """
        metrics = {}
        
        for service_name, service_config in self.config['SERVICES'].items():
            # For now, we'll just return basic health info
            # In a real implementation, this would call metrics endpoints
            health_url = service_config.get('health_check')
            if health_url:
                is_healthy, details = await self.check_service_health(service_name, health_url)
                metrics[service_name] = {
                    'healthy': is_healthy,
                    'response_time': details.get('response_time', 0),
                    'status_code': details.get('status_code'),
                    'error': details.get('error')
                }
        
        return metrics