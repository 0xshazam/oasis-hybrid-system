# 🌴 Oasis Hybrid Orchestrator
> A Real-Time Energy Management System for Hybrid Villages using **CQRS** and **Event Sourcing**.

## 🏗️ Architecture: The "Zero-to-Hero" Loop
This project implements a hybrid event-driven architecture to manage and predict rural energy consumption.

- **Command Side (Java):** Parses weather datasets and produces events to Kafka.
- **Event Bus (Kafka):** High-throughput stream of weather telemetry.
- **Inference Engine (Python):** gRPC-powered AI brain that predicts solar yield and electrical demand.
- **Read Model (Postgres):** Optimized snapshot of AI "Facts" for real-time visualization.

## 🚀 Tech Stack
- **Backend:** Spring Boot 3.4, Java 23, Spring Data JPA.
- **AI Brain:** Python (TensorFlow/Scikit-learn), gRPC.
- **Streaming:** Kafka (KRaft mode).
- **Database:** PostgreSQL.
- **DevOps:** Docker, GitHub Actions CI/CD.

## 📊 Data Insights (For Frontend Reference)
The system exposes "Energy Facts" with the following schema:
- `timestamp`: ISO-8601 (The 'dt' from the dataset)
- `energyType`: `SOLAR_PV` | `ELEC_DEMAND` | `THERMAL_DEMAND`
- `predictedValue`: Double
- `unit`: `kWh` or `kW`