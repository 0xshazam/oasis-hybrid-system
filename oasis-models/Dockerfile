FROM python:3.11-slim

WORKDIR /app

# Install system dependencies for C extensions (needed by gRPC/scikit-learn)
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the gRPC stubs and server logic
COPY server.py .
COPY contract_pb2.py .
COPY contract_pb2_grpc.py .

# Copy the Intelligence (Models & Scalers)
# We replicate the structure from your screenshot for cleanliness
COPY models/ ./models/
COPY scalers/ ./scalers/

EXPOSE 50051

CMD ["python", "server.py"]