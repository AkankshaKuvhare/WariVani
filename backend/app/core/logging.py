import logging
import sys

# Configuration format for logs
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

def setup_logging() -> None:
    """Configures the standard root logging layout to standard output."""
    logging.basicConfig(
        level=logging.INFO,
        format=LOG_FORMAT,
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )
    # Expose SQL engine logging alerts but suppress verbose query outputs in dev info
    logging.getLogger("sqlalchemy.engine").setLevel(logging.WARNING)

# Initialize configuration
setup_logging()

# Global application logger instance
logger = logging.getLogger("warivaani")
