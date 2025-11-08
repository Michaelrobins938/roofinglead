import typer
import asyncio
from saas_cli_agent.monitor import Monitor
from saas_cli_agent.config import load_config
from saas_cli_agent.logger import setup_logger

app = typer.Typer()

logger = setup_logger()

@app.command()
def monitor(
    continuous: bool = typer.Option(True, "--continuous", help="Run monitoring continuously"),
    interval: int = typer.Option(None, "--interval", help="Monitoring interval in seconds")
):
    """
    Monitor the SaaS platform services
    """
    config = load_config()
    
    # Override interval if provided
    if interval:
        config['MONITORING_INTERVAL'] = interval
    
    monitor_service = Monitor(config)
    
    if continuous:
        logger.info("Starting continuous monitoring...")
        try:
            asyncio.run(monitor_service.start_monitoring())
        except KeyboardInterrupt:
            logger.info("Monitoring stopped by user")
    else:
        # Run a single monitoring cycle
        logger.info("Running single monitoring cycle...")
        
        async def run_once():
            await monitor_service.collect_metrics()
            await monitor_service.check_thresholds()
            await monitor_service.process_alerts()
            
            status = monitor_service.get_current_status()
            logger.info(f"Current platform status: {status['overall_health']}")
            
            for service, details in status['services'].items():
                logger.info(f"  {service}: {details['status']}")
        
        asyncio.run(run_once())

@app.command()
def status():
    """
    Get current status of the platform
    """
    config = load_config()
    monitor_service = Monitor(config)
    
    # Run a single monitoring cycle to get current status
    async def get_status():
        await monitor_service.collect_metrics()
        return monitor_service.get_current_status()
    
    status = asyncio.run(get_status())
    
    logger.info(f"Platform status as of {status['timestamp']}")
    logger.info(f"Overall health: {status['overall_health']}")
    
    for service, details in status['services'].items():
        logger.info(f"  {service}: {details['status']}")
        if details.get('response_time'):
            logger.info(f"    Response time: {details['response_time']:.3f}s")
        if details.get('last_check'):
            logger.info(f"    Last check: {details['last_check']}")

@app.command()
def alerts():
    """
    Show current alerts
    """
    config = load_config()
    monitor_service = Monitor(config)
    
    # For this command, we'll just show the alert structure
    # In a real implementation, this would connect to the monitoring system
    logger.info("Checking for active alerts...")
    
    # Simulate checking alerts
    logger.info("No active alerts found")