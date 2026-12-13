
#!/bin/bash
set -euo pipefail

if ! command -v docker >/dev/null 2>&1; then
  dnf install -y docker
  systemctl enable --now docker
fi

if ! docker compose version >/dev/null 2>&1; then
  mkdir -p /usr/local/lib/docker/cli-plugins
  curl -fsSL "https://github.com/docker/compose/releases/download/v2.32.4/docker-compose-linux-x86_64" \
    -o /usr/local/lib/docker/cli-plugins/docker-compose
  chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
fi

if ! mountpoint -q /mnt/taskflow-data; then
  echo "TaskFlow persistent data volume is not mounted." >&2
  exit 1
fi

cd /opt/taskflow

export PGDATA_DIR="/mnt/taskflow-data"

docker compose up -d --build

for _ in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8000/health >/dev/null; then
    echo "TaskFlow API is healthy."
    exit 0
  fi
  sleep 5
done

docker compose logs
exit 1
