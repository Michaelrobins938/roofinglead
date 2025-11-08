import asyncio
import time
from datetime import datetime
from typing import Dict, List, Any
from saas_cli_agent.health_check import HealthChecker
from saas_cli_agent.logger import setup_logger

logger = setup_logger()

class Monitor:
    def __init__(self, config):
        self.config = config
        self.health_checker = HealthChecker(config)
        self.monitoring_interval = config.get('MONITORING_INTERVAL', 30)
        self.metrics_history = {}
        self.alerts = []
        
    async def start_monitoring(self):
        """
        Start continuous monitoring of services
        """
        logger.info("Starting monitoring service...")
        
        while True:
            try:
                await self.collect_metrics()
                await self.check_thresholds()
                await self.process_alerts()
                
                # Wait for the next monitoring cycle
                await asyncio.sleep(self.monitoring_interval)
                
            except KeyboardInterrupt:
                logger.info("Monitoring stopped by user")
                break
            except Exception as e:
                logger.error(f"Error during monitoring cycle: {str(e)}")
                await asyncio.sleep(self.monitoring_interval)
    
    async def collect_metrics(self):
        """
        Collect metrics from all services
        """
        logger.debug("Collecting metrics...")
        
        # Get current metrics
        current_metrics = await self.health_checker.get_service_metrics()
        
        # Store metrics in history
        for service_name, metrics in current_metrics.items():
            if service_name not in self.metrics_history:
                self.metrics_history[service_name] = []
            
            # Add timestamp to metrics
            metrics['timestamp'] = datetime.now().isoformat()
            self.metrics_history[service_name].append(metrics)
            
            # Keep only last 100 metrics to prevent memory issues
            if len(self.metrics_history[service_name]) > 100:
                self.metrics_history[service_name] = self.metrics_history[service_name][-100:]
        
        logger.debug(f"Collected metrics for {len(current_metrics)} services")
    
    async def check_thresholds(self):
        """
        Check if any metrics exceed thresholds
        """
        thresholds = self.config['THRESHOLDS']
        
        # Check service uptime
        await self._check_service_uptime(thresholds)
        
        # Check API response latency
        await self._check_api_response_latency(thresholds)
        
        # In a real implementation, we would also check:
        # - Event bus queue depth
        # - AI model drift
        # - Workflow error rate
        
    async def _check_service_uptime(self, thresholds: Dict[str, Any]):
        """
        Check service uptime against threshold
        """
        required_uptime = thresholds.get('service_uptime', 99.8)
        
        for service_name, metrics_list in self.metrics_history.items():
            if not metrics_list:
                continue
                
            total_checks = len(metrics_list)
            healthy_checks = sum(1 for m in metrics_list if m.get('healthy', False))
            uptime_percentage = (healthy_checks / total_checks) * 100
            
            if uptime_percentage < required_uptime:
                alert = {
                    'type': 'service_uptime',
                    'service': service_name,
                    'current': uptime_percentage,
                    'threshold': required_uptime,
                    'timestamp': datetime.now().isoformat(),
                    'message': f"Service {service_name} uptime is {uptime_percentage:.2f}% below threshold of {required_uptime}%"
                }
                self.alerts.append(alert)
                logger.warning(alert['message'])
    
    async def _check_api_response_latency(self, thresholds: Dict[str, Any]):
        """
        Check API response latency against threshold
        """
        latency_threshold = thresholds.get('api_response_latency', 2.0)
        
        for service_name, metrics_list in self.metrics_history.items():
            if not metrics_list:
                continue
                
            recent_metrics = metrics_list[-10:]  # Check last 10 metrics
            recent_latencies = [m.get('response_time', 0) for m in recent_metrics if m.get('healthy', False)]
            
            if recent_latencies:
                avg_latency = sum(recent_latencies) / len(recent_latencies)
                
                if avg_latency > latency_threshold:
                    alert = {
                        'type': 'api_response_latency',
                        'service': service_name,
                        'current': avg_latency,
                        'threshold': latency_threshold,
                        'timestamp': datetime.now().isoformat(),
                        'message': f"Service {service_name} average response time is {avg_latency:.2f}s above threshold of {latency_threshold}s"
                    }
                    self.alerts.append(alert)
                    logger.warning(alert['message'])
    
    async def process_alerts(self):
        """
        Process any generated alerts
        """
        if not self.alerts:
            return
            
        for alert in self.alerts:
            logger.critical(f"ALERT: {alert['message']}")
            # In a real implementation, this would send notifications via email, Slack, etc.
            
        # Clear processed alerts
        self.alerts.clear()
    
    def get_current_status(self) -> Dict[str, Any]:
        """
        Get current status of all services
        """
        status = {
            'timestamp': datetime.now().isoformat(),
            'services': {},
            'overall_health': 'healthy'
        }
        
        for service_name, metrics_list in self.metrics_history.items():
            if not metrics_list:
                status['services'][service_name] = {'status': 'unknown', 'last_check': None}
                status['overall_health'] = 'degraded'
                continue
                
            latest_metrics = metrics_list[-1]
            is_healthy = latest_metrics.get('healthy', False)
            
            status['services'][service_name] = {
                'status': 'healthy' if is_healthy else 'unhealthy',
                'response_time': latest_metrics.get('response_time'),
                'last_check': latest_metrics.get('timestamp')
            }
            
            if not is_healthy:
                status['overall_health'] = 'degraded'
        
        return status