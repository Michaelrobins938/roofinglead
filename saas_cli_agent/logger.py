import logging
import sys
from datetime import datetime
from pathlib import Path

def setup_logger(log_level: str = 'INFO'):
    """
    Setup logging configuration for the CLI agent
    """
    # Create logs directory if it doesn't exist
    logs_dir = Path('./logs')
    logs_dir.mkdir(exist_ok=True)
    
    # Create logger
    logger = logging.getLogger('saas_cli_agent')
    logger.setLevel(getattr(logging, log_level.upper()))
    
    # Prevent adding handlers multiple times
    if logger.handlers:
        return logger
    
    # Create formatters
    detailed_formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(funcName)s:%(lineno)d - %(message)s'
    )
    simple_formatter = logging.Formatter(
        '%(asctime)s - %(levelname)s - %(message)s'
    )
    
    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(simple_formatter)
    console_handler.setLevel(logging.INFO)
    
    # File handler for general logs
    general_log_file = logs_dir / f"saas_cli_agent_{datetime.now().strftime('%Y%m%d')}.log"
    file_handler = logging.FileHandler(general_log_file)
    file_handler.setFormatter(detailed_formatter)
    file_handler.setLevel(getattr(logging, log_level.upper()))
    
    # File handler for audit trail
    audit_log_file = logs_dir / f"audit_trail_{datetime.now().strftime('%Y%m%d')}.log"
    audit_handler = logging.FileHandler(audit_log_file)
    audit_handler.setFormatter(detailed_formatter)
    audit_handler.setLevel(logging.INFO)
    
    # Add handlers to logger
    logger.addHandler(console_handler)
    logger.addHandler(file_handler)
    logger.addHandler(audit_handler)
    
    # Also configure the root logger
    root_logger = logging.getLogger()
    root_logger.setLevel(getattr(logging, log_level.upper()))
    
    return logger