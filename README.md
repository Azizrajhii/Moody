
# Moody — Music app + recommender

Moody is a small music application composed of three parts:

- A Laravel backend (`laravel-project`) that serves the REST API and optional local recommendation logic.
- An Angular frontend (`Moody/`) for the web UI.
- A lightweight Python recommender microservice (`recommender/`) that can be run locally and accepts play events and serves personalized recommendations.

This repository contains the full stack for local development and integration testing of the recommender alongside the app.

## Features

- Forward play events from the Laravel backend to the recommender service.
- Request recommendations from the recommender via `GET /api/recommendations/{user}` (falls back to local Laravel logic if the microservice is unavailable).
- Simple, testable recommender implementation in `recommender/` using CSV training data in `recommender/data/plays.csv`.

## Architecture overview

- Backend: PHP 8+ + Laravel
- Frontend: Angular (TypeScript)
- Recommender: Python (pip requirements listed in `recommender/requirements.txt`)

## Quickstart (development)

Prerequisites:

- PHP 8+, Composer
- Node.js 16+ and npm
- Python 3.10+ and pip

1. Clone the repo

```bash
git clone <repo-url>
cd Moody
```

2. Start the recommender service (optional but recommended)

```powershell
# from the repo root
cd recommender
# create and activate a venv (optional)
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
# Use the provided script (Windows) or run the Python service directly
.\start-recommender.ps1
```

In VS Code you can also run the `Start Recommender Service` task defined in the workspace tasks.

3. Configure and run the Laravel app

```bash
cd laravel-project
cp .env.example .env
# Edit .env and set RECOMMENDER_URL and RECOMMENDER_API_KEY if using the microservice
# RECOMMENDER_URL=http://localhost:9000
# RECOMMENDER_API_KEY=change_this_to_a_secret
composer install
php artisan key:generate
php artisan migrate --seed
npm install
npm run dev
# Start the backend server
php artisan serve --host=127.0.0.1 --port=8000
```

4. Start the Angular frontend (optional)

```bash
cd Moody
npm install
npm run start
```

Open your browser at the address the frontend or Laravel serve command prints (commonly `http://localhost:8000` or the Angular dev server URL).

## API examples

Request recommendations (Laravel forwards to the recommender when configured):

```bash
curl "http://localhost:8000/api/recommendations/{user_id}"
```

Forward a play event from the app (Laravel `EventController` will forward to the recommender `/ingest` endpoint when configured):

```bash
curl -X POST "http://localhost:8000/api/events" -H "Content-Type: application/json" -d '{"user_id":123, "song_id":456, "timestamp":"2026-01-01T12:00:00Z"}'
```

## Where to look in the code

- `laravel-project/routes/api.php`: API routes (recommendations and events).
- `laravel-project/app/Http/Controllers/RecommendationController.php`: forwards recommendation requests when `RECOMMENDER_URL` is set.
- `laravel-project/app/Http/Controllers/EventController.php`: forwards play events to the recommender's `/ingest` endpoint when configured.
- `recommender/`: Python microservice code, training and data.
- `Moody/`: Angular frontend source.

## Development notes

- The Laravel app gracefully falls back to local recommendation logic if the remote recommender is unavailable — this makes it easy to develop without the microservice.
- The recommender ships with example data at `recommender/data/plays.csv`. Re-train or replace data as needed.

## Contributing

Contributions are welcome. Please open issues or PRs with a clear description of the change and any testing steps.

## License

This project is provided under the MIT license.

