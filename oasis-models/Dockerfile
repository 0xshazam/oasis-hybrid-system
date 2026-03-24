# Use Python 3.12 to match the training environment
FROM python:3.12-slim

WORKDIR /app

# Install system dependencies for AI libraries
RUN apt-get update && apt-get install -y \
    build-essential \
    python3-dev \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install --no-cache-dir --default-timeout=100 -r requirements.txt

# Copy the server and logic
COPY server.py .
COPY contract_pb2.py .
COPY contract_pb2_grpc.py .

# Copy all essential project folders
COPY services/ ./services/
COPY models/ ./models/
COPY scalers/ ./scalers/

EXPOSE 50051

CMD ["python", "server.py"]