#!/usr/bin/env bash
# ==============================================================================
# STUDENT MODULE — Database Disaster Recovery Restore Script (Linux / Bash)
# ==============================================================================
set -euo pipefail

if [[ $# -lt 1 ]]; then
    echo "Usage: $0 <path_to_backup_archive.sql.gz | .sql>" >&2
    exit 1
fi

BACKUP_FILE="$1"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-root}"
DB_PASS="${DB_PASS:-Root@12345}"
DB_NAME="${DB_NAME:-studentmodule_db}"

if [[ ! -f "$BACKUP_FILE" ]]; then
    echo "[ERROR] Archive file not found: $BACKUP_FILE" >&2
    exit 1
fi

echo "=========================================================="
echo "  STUDENT MODULE: DATABASE RESTORE (LINUX)"
echo "=========================================================="
echo "[WARNING] Restoring database '${DB_NAME}' from: ${BACKUP_FILE}"

if [[ "$BACKUP_FILE" == *.gz ]]; then
    gzip -dc "$BACKUP_FILE" | mysql --host="$DB_HOST" --port="$DB_PORT" --user="$DB_USER" --password="$DB_PASS" "$DB_NAME"
else
    mysql --host="$DB_HOST" --port="$DB_PORT" --user="$DB_USER" --password="$DB_PASS" "$DB_NAME" < "$BACKUP_FILE"
fi

echo "[SUCCESS] Database '${DB_NAME}' restored successfully."
exit 0

