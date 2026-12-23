#!/usr/bin/env bash
# Prueba las migraciones en un Postgres descartable (necesita Docker). No toca ninguna base real.
set -euo pipefail
cd "$(dirname "$0")/.."

contenedor=$(docker run -d --rm --network none -e POSTGRES_PASSWORD=prueba postgres:16-alpine)
trap 'docker stop "$contenedor" >/dev/null' EXIT

# Se espera por TCP: el servidor temporal del arranque solo atiende por socket.
for _ in $(seq 60); do
  docker exec "$contenedor" pg_isready -q -h 127.0.0.1 -U postgres && break
  sleep 0.5
done

sql() { docker exec -i "$contenedor" psql -q -X -v ON_ERROR_STOP=1 -U postgres -o /dev/null <"$1"; }

sql pruebas/imitar_supabase.sql
for migracion in migrations/*.sql; do sql "$migracion"; done
sql pruebas/pruebas.sql
echo "Todas las pruebas pasaron."
