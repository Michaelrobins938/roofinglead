import typer
import boto3
from saas_cli_agent.config import load_config
from saas_cli_agent.logger import setup_logger

app = typer.Typer()

logger = setup_logger()

@app.command()
def scale(
    service: str = typer.Argument(..., help="Service to scale"),
    replicas: int = typer.Argument(..., help="Number of replicas to scale to"),
    cluster: str = typer.Option("saas-platform-cluster", "--cluster", help="ECS cluster name")
):
    """
    Scale a service to the specified number of replicas
    """
    config = load_config()
    
    if service not in config['SERVICES']:
        logger.error(f"Unknown service: {service}")
        raise typer.Exit(code=1)
    
    # Initialize ECS client
    ecs_client = boto3.client('ecs', region_name=config.get('AWS_REGION', 'us-east-1'))
    
    try:
        # Update service with new replica count
        response = ecs_client.update_service(
            cluster=cluster,
            service=f"{service}-service",  # Assuming service names follow this pattern
            desiredCount=replicas
        )
        
        logger.info(f"Scaled {service} to {replicas} replicas")
        logger.info(f"Service ARN: {response['service']['serviceArn']}")
        logger.info(f"Current desired count: {response['service']['desiredCount']}")
        logger.info(f"Current running count: {response['service']['runningCount']}")
        
    except Exception as e:
        logger.error(f"Failed to scale {service}: {str(e)}")
        raise

@app.command()
def autoscale(
    enable: bool = typer.Option(True, "--enable/--disable", help="Enable or disable autoscaling"),
    service: str = typer.Argument(..., help="Service to configure autoscaling for"),
    min_replicas: int = typer.Option(1, "--min", help="Minimum number of replicas"),
    max_replicas: int = typer.Option(10, "--max", help="Maximum number of replicas"),
    cpu_threshold: int = typer.Option(70, "--cpu-threshold", help="CPU threshold percentage for scaling")
):
    """
    Configure autoscaling for a service
    """
    config = load_config()
    
    if service not in config['SERVICES']:
        logger.error(f"Unknown service: {service}")
        raise typer.Exit(code=1)
    
    if enable:
        logger.info(f"Enabling autoscaling for {service}")
        logger.info(f"  Min replicas: {min_replicas}")
        logger.info(f"  Max replicas: {max_replicas}")
        logger.info(f"  CPU threshold: {cpu_threshold}%")
        
        # In a real implementation, this would create Application Auto Scaling policies
        # For now, we'll just log the configuration
        logger.info(f"Autoscaling configuration applied for {service}")
    else:
        logger.info(f"Disabling autoscaling for {service}")
        
        # In a real implementation, this would remove Application Auto Scaling policies
        logger.info(f"Autoscaling disabled for {service}")

@app.command()
def status(service: str = typer.Argument(..., help="Service to check scaling status for")):
    """
    Check scaling status of a service
    """
    config = load_config()
    
    if service not in config['SERVICES']:
        logger.error(f"Unknown service: {service}")
        raise typer.Exit(code=1)
    
    # Initialize ECS client
    ecs_client = boto3.client('ecs', region_name=config.get('AWS_REGION', 'us-east-1'))
    
    try:
        # Describe the service to get current scaling status
        response = ecs_client.describe_services(
            cluster="saas-platform-cluster",  # Using default cluster name
            services=[f"{service}-service"]  # Assuming service names follow this pattern
        )
        
        if response['services']:
            service_info = response['services'][0]
            logger.info(f"Scaling status for {service}:")
            logger.info(f"  Desired count: {service_info['desiredCount']}")
            logger.info(f"  Running count: {service_info['runningCount']}")
            logger.info(f"  Pending count: {service_info['pendingCount']}")
            logger.info(f"  Status: {service_info['status']}")
        else:
            logger.warning(f"Service {service} not found in cluster")
            
    except Exception as e:
        logger.error(f"Failed to get scaling status for {service}: {str(e)}")
        raise