import os

# Read configuration from the environment; fail fast if it is missing
DATABASE_URL = os.environ["DATABASE_URL"]
TIMEOUT_SECONDS = float(os.getenv("TIMEOUT_SECONDS", "5"))

# Local development: set it in your shell or an uncommitted .env file
#   export DATABASE_URL=postgresql://localhost/shop_dev
