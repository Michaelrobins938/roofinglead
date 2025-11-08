import click
import typer
from saas_cli_agent.commands import deploy, monitor, scale, repair, detect_anomalies
from saas_cli_agent.config import load_config
from saas_cli_agent.logger import setup_logger

app = typer.Typer()

@app.callback()
def callback():
    """
    SaaS Platform CLI Agent - Automate deployment, monitoring, and management of your multi-tenant SaaS platform
    """
    # Load configuration
    config = load_config()
    
    # Setup logging
    setup_logger(config.get('LOG_LEVEL', 'INFO'))

app.add_typer(deploy.app, name="deploy")
app.add_typer(monitor.app, name="monitor")
app.add_typer(scale.app, name="scale")
app.add_typer(repair.app, name="repair")
app.add_typer(detect_anomalies.app, name="detect-anomalies")

if __name__ == "__main__":
    app()