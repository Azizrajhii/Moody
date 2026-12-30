FROM php:8.2-cli

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip libzip-dev ca-certificates \
    && docker-php-ext-install zip pdo pdo_mysql \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . .
RUN composer install --no-dev --optimize-autoloader --no-interaction \
    && mkdir -p storage/framework/{cache,sessions,views} storage/logs bootstrap/cache \
    && chmod -R 777 storage bootstrap/cache

ENV APP_ENV=production APP_DEBUG=false LOG_CHANNEL=stderr \
    MYSQL_ATTR_SSL_CA=/etc/ssl/certs/ca-certificates.crt

EXPOSE 10000
# Migrate, seed the demo data once (when the songs table is empty), then serve.
CMD if [ -z "$APP_KEY" ]; then export APP_KEY="base64:$(head -c 32 /dev/urandom | base64)"; fi; \
    php artisan config:cache && php artisan migrate --force \
    && php artisan tinker --execute="exit(\App\Models\Song::count() ? 0 : 1);" || php artisan db:seed --force; \
    php artisan db:seed --class=DemoMusicSeeder --force || true; \
    php artisan storage:link; php artisan serve --host=0.0.0.0 --port=${PORT:-10000}
