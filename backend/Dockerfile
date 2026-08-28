# Stage 1: Compile dependency wheels
FROM python:3.11-slim AS builder

WORKDIR /code

# Install system dependencies needed for compiling binary wheels (e.g., psycopg2)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

# Install dependencies into user directory context
RUN pip install --no-cache-dir --user -r requirements.txt

# Stage 2: Deploy minimal runtime environment
FROM python:3.11-slim AS runner

WORKDIR /code

# Install light dynamic runtime libraries for PostgreSQL client
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Copy built dependency contexts from stage 1 builder
COPY --from=builder /root/.local /root/.local
COPY . .

# Extend runtime paths to locate user-level packages and binaries
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1

EXPOSE 8000

# Default uvicorn runner command
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
