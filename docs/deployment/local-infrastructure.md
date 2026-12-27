# Local infrastructure

Requires Docker Engine and the Docker Compose plugin.

Set a disposable local database password in the shell before starting services:

    export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
    docker compose up -d
    docker compose ps

The Compose file refuses to start if POSTGRES_PASSWORD is missing. Keep credentials in your local environment or an ignored .env file; never commit .env files. GitHub Actions supplies a throwaway validation-only value for configuration parsing.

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

Kafka has no TLS/SASL in this local-only topology. No cloud resources, external Kafka cluster, production deployment, backup, restore drill or high-availability claim is part of this milestone.

Limitations: no API/worker is wired yet; single-node Kafka cannot demonstrate replication/failover; volumes are not backups; resource limits will follow workload measurements.
