#!/usr/bin/env bash
# ==============================================================================
# STUDENT MODULE — Automated MySQL Database Backup Script (Linux / Bash / Cron)
# ==============================================================================
set -euo pipefail

DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-3306}"
DB_USER="${DB_USER:-root}"
DB_PASS="${DB_PASS:-Root@12345}"
DB_NAME="${DB_NAME:-studentmodule_db}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/studentmodule}"
RETENTION_DAYS=30

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
SQL_FILE="${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.sql"
GZ_FILE="${SQL_FILE}.gz"

echo "=========================================================="
echo "  STUDENT MODULE: AUTOMATED DATABASE BACKUP (LINUX)"
echo "=========================================================="
echo "[INFO] Target Database: ${DB_NAME} on ${DB_HOST}:${DB_PORT}"

# Execute mysqldump with single-transaction consistency and gzip stream
mysqldump \
  --host="$DB_HOST" \
  --port="$DB_PORT" \
  --user="$DB_USER" \
  --password="$DB_PASS" \
  --single-transaction \
  --quick \
  --routines \
  --triggers \
  --events \
  "$DB_NAME" | gzip -9 > "$GZ_FILE"

if [[ ! -s "$GZ_FILE" ]]; then
    echo "[ERROR] Backup archive was not created or is empty!" >&2
    exit 1
fi

SIZE_KB=$(du -k "$GZ_FILE" | cut -f1)
echo "[SUCCESS] Backup created: ${GZ_FILE} (${SIZE_KB} KB)"

# Prune archives older than retention period
find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete
echo "[COMPLETE] Purged archives older than ${RETENTION_DAYS} days."
exit 0

