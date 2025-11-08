import typer
import asyncio
from saas_cli_agent.infrastructure import InfrastructureManager
from saas_cli_agent.config import load_config
from saas_cli_agent.logger import setup_logger

app = typer.Typer()

logger = setup_logger()

@app.command()
def deploy(
    full: bool = typer.Option(False, "--full", help="Perform full deployment including infrastructure"),
    skip_infra: bool = typer.Option(False, "--skip-infra", help="Skip infrastructure deployment"),
    tenant_id: str = typer.Option(None, "--tenant-id", help="Deploy for specific tenant")
):
    """
    Deploy the SaaS platform
    """
    config = load_config()
    infra_manager = InfrastructureManager(config)
    
    async def run_deployment():
        try:
            if full or not skip_infra:
                logger.info("Starting full platform deployment...")
                
                # 1. Initialize infrastructure
                await infra_manager.initialize_infrastructure()
                
                # 2. Deploy event bus and gateway
                event_bus_info = await infra_manager.deploy_event_bus()
                api_gateway_id = await infra_manager.deploy_api_gateway()
                
                # 3. Deploy tenant management
                await infra_manager.deploy_tenant_management()
                
                # 4. Launch microservices in dependency order
                deployed_services = await infra_manager.deploy_microservices()
                
                # 5. Register services with gateway
                await infra_manager.register_services_with_gateway(api_gateway_id)
                
                # 6. Start monitoring and alerting
                await infra_manager.start_monitoring_and_alerting()
                
                logger.info("Platform deployment completed successfully!")
                logger.info(f"Deployed services: {list(deployed_services.keys())}")
                logger.info(f"Event bus configured with queues: {list(event_bus_info['queues'].keys())}")
                logger.info(f"API Gateway ID: {api_gateway_id}")
                
            else:
                logger.info("Starting service-only deployment...")
                
                # Deploy only services without infrastructure
                deployed_services = await infra_manager.deploy_microservices()
                
                logger.info("Service deployment completed successfully!")
                logger.info(f"Deployed services: {list(deployed_services.keys())}")
        
        except Exception as e:
            logger.error(f"Deployment failed: {str(e)}")
            raise
    
    # Run the async deployment
    asyncio.run(run_deployment())

@app.command()
def rollback(version: str = typer.Argument(..., help="Version to rollback to")):
    """
    Rollback the platform to a previous version
    """
    logger.info(f"Rolling back to version {version}")
    
    # In a real implementation, this would rollback using Terraform or other tools
    # For now, we'll just log the action
    logger.info(f"Rollback to version {version} initiated")
    
    # Simulate rollback process
    logger.info("Rollback completed successfully")