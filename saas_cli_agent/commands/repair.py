import typer
import boto3
import asyncio
from saas_cli_agent.health_check import HealthChecker
from saas_cli_agent.config import load_config
from saas_cli_agent.logger import setup_logger

app = typer.Typer()

logger = setup_logger()

@app.command()
def repair(
    service: str = typer.Argument(..., help="Service to repair"),
    force: bool = typer.Option(False, "--force", help="Force repair even if service is healthy")
):
    """
    Repair a service by restarting it
    """
    config = load_config()
    health_checker = HealthChecker(config)
    
    if service not in config['SERVICES']:
        logger.error(f"Unknown service: {service}")
        raise typer.Exit(code=1)
    
    # Check current health status
    health_url = config['SERVICES'][service].get('health_check')
    if not health_url:
        logger.error(f"No health check URL configured for {service}")
        raise typer.Exit(code=1)
    
    async def check_and_repair():
        is_healthy, details = await health_checker.check_service_health(service, health_url)
        
        if is_healthy and not force:
            logger.info(f"{service} is healthy, no repair needed")
            return
        
        logger.warning(f"{service} is unhealthy, initiating repair...")
        logger.info(f"Health details: {details}")
        
        # Initialize ECS client
        ecs_client = boto3.client('ecs', region_name=config.get('AWS_REGION', 'us-east-1'))
        
        try:
            # Restart the service by updating it (this causes a rolling restart)
            response = ecs_client.update_service(
                cluster="saas-platform-cluster",  # Using default cluster name
                service=f"{service}-service",  # Assuming service names follow this pattern
                forceNewDeployment=True
            )
            
            logger.info(f"Repair initiated for {service}")
            logger.info(f"Service ARN: {response['service']['serviceArn']}")
            logger.info(f"Deployment status: {response['service']['status']}")
            
            # Wait for service to be stable
            waiter = ecs_client.get_waiter('services_stable')
            waiter.wait(
                cluster="saas-platform-cluster",
                services=[f"{service}-service"]
            )
            
            logger.info(f"{service} repair completed successfully")
            
        except Exception as e:
            logger.error(f"Failed to repair {service}: {str(e)}")
            raise
    
    asyncio.run(check_and_repair())

@app.command()
def auto_heal():
    """
    Automatically detect and repair unhealthy services
    """
    config = load_config()
    health_checker = HealthChecker(config)
    
    async def run_auto_heal():
        logger.info("Starting auto-healing process...")
        
        # Check health of all services
        health_results = await health_checker.check_all_services()
        
        unhealthy_services = []
        for service_name, (is_healthy, details) in health_results.items():
            if not is_healthy:
                unhealthy_services.append((service_name, details))
        
        if not unhealthy_services:
            logger.info("All services are healthy, no repairs needed")
            return
        
        logger.warning(f"Found {len(unhealthy_services)} unhealthy services")
        
        # Initialize ECS client
        ecs_client = boto3.client('ecs', region_name=config.get('AWS_REGION', 'us-east-1'))
        
        for service_name, details in unhealthy_services:
            logger.warning(f"Auto-healing {service_name}: {details.get('error', 'Unknown error')}")
            
            try:
                # Restart the service by updating it (this causes a rolling restart)
                response = ecs_client.update_service(
                    cluster="saas-platform-cluster",  # Using default cluster name
                    service=f"{service_name}-service",  # Assuming service names follow this pattern
                    forceNewDeployment=True
                )
                
                logger.info(f"Auto-heal initiated for {service_name}")
                
                # Wait for service to be stable
                waiter = ecs_client.get_waiter('services_stable')
                waiter.wait(
                    cluster="saas-platform-cluster",
                    services=[f"{service_name}-service"]
                )
                
                logger.info(f"{service_name} auto-healing completed")
                
            except Exception as e:
                logger.error(f"Failed to auto-heal {service_name}: {str(e)}")
    
    asyncio.run(run_auto_heal())

@app.command()
def rollback_service(
    service: str = typer.Argument(..., help="Service to rollback"),
    task_definition: str = typer.Option(None, "--task-def", help="Specific task definition to rollback to")
):
    """
    Rollback a service to a previous version
    """
    config = load_config()
    
    if service not in config['SERVICES']:
        logger.error(f"Unknown service: {service}")
        raise typer.Exit(code=1)
    
    # Initialize ECS client
    ecs_client = boto3.client('ecs', region_name=config.get('AWS_REGION', 'us-east-1'))
    
    try:
        if task_definition:
            logger.info(f"Rolling back {service} to task definition: {task_definition}")
            
            # Update service with previous task definition
            response = ecs_client.update_service(
                cluster="saas-platform-cluster",
                service=f"{service}-service",
                taskDefinition=task_definition
            )
            
            logger.info(f"Rollback initiated for {service}")
            logger.info(f"New task definition: {response['service']['taskDefinition']}")
        else:
            # Get service info to determine current task definition
            response = ecs_client.describe_services(
                cluster="saas-platform-cluster",
                services=[f"{service}-service"]
            )
            
            if response['services']:
                current_service = response['services'][0]
                current_task_def = current_service['taskDefinition']
                
                # In a real implementation, we would find the previous task definition
                # For now, we'll just log what would happen
                logger.info(f"Current task definition for {service}: {current_task_def}")
                logger.info(f"Would rollback {service} to previous version")
            else:
                logger.error(f"Service {service} not found")
                raise typer.Exit(code=1)
        
    except Exception as e:
        logger.error(f"Failed to rollback {service}: {str(e)}")
        raise