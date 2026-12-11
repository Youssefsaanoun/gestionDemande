#!/bin/sh

until php artisan migrate --force; do
  echo "Attente de MySQL..."
  sleep 3
done

php artisan db:seed --force
php artisan config:clear

php artisan serve --host=0.0.0.0 --port=8000 --no-reload
