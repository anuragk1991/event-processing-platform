# Local infrastructure

Requires Docker Engine and the Docker Compose plugin.

    docker compose up -d
    docker compose ps

Endpoints:
- PostgreSQL: localhost:5432, database events, user events_app
- Kafka: localhost:9092 for host processes; kafka:29092 for containers on the Compose network

Kafka uses KRaft with one combined broker/controller node. This is a developer topology, not a production availability topology. Replication factor 1 means broker loss makes the local event log unavailable. The volume preserves data across ordinary container restarts but is not a backup.

Both services have health checks. Wait for healthy status before starting application processes.

To stop without deleting local data:

    docker compose down

To destroy local synthetic data and Kafka records:

    docker compose down -v

The second command is destructive and must only be used for disposable local environments.

Credentials are local-only placeholders. Never reuse them outside a developer workstation. No cloud resources, external Kafka cluster, production deployment, backup, restore drill or high-availability claim is part of this milestone.

Limitations: no API/worker is wired yet; single-node Kafka cannot demonstrate replication/failover; TLS/SASL is not configured; volumes are not backups; resource limits will follow workload measurements.
