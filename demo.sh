#!/bin/sh
set -eu
cd "$(dirname "$0")"
export UV_PROJECT_ENVIRONMENT=blog2026
if ! uv sync --frozen; then
  echo "Retrying locked packages via PyPI"
  uv export --frozen --no-emit-project --no-header --no-annotate |
    uv pip install --python blog2026/bin/python --index-url https://pypi.org/simple --require-hashes -r -
fi
PY=./blog2026/bin/python
if [ ! -e .env ]; then
  (umask 077; set -C; "$PY" -c 'import secrets; print("export DJANGO_SECRET_KEY="+secrets.token_urlsafe(48))' > .env)
fi
set -a
. ./.env
set +a
"$PY" manage.py setup_demo
exec "$PY" manage.py runserver
