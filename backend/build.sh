#!/usr/bin/env bash
# Render build script (root directory: backend)
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate
